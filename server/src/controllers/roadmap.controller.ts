import { Response, NextFunction } from 'express';
import prisma from '../config/db';
import { memoryDb, isDbOffline } from '../utils/mockDb';
import { ApiError } from '../middleware/error.middleware';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { generateRoadmap } from '../services/ai.service';
import { logger } from '../utils/logger';

// 1. Generate new roadmap
export const createUserRoadmap = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw new ApiError(401, 'Unauthorized');

    const { weakAreas } = req.body;
    if (!weakAreas || !Array.isArray(weakAreas)) {
      throw new ApiError(400, 'Please provide an array of weak areas to focus on.');
    }

    // Retrieve user skills from profile
    let skills: string[] = [];
    if (isDbOffline()) {
      const user = memoryDb.users.find(u => u.id === userId);
      skills = user?.profile?.skills || [];
    } else {
      const profile = await prisma.profile.findUnique({ where: { userId } });
      skills = profile?.skills || [];
    }

    logger.info(`Generating career study roadmap for user ${userId}...`);
    const roadmapData = await generateRoadmap(skills, weakAreas);

    let savedRoadmap: any;

    if (isDbOffline()) {
      // Clean previous roadmaps
      memoryDb.roadmaps = memoryDb.roadmaps.filter(r => r.userId !== userId);
      
      savedRoadmap = {
        id: 'road-' + Math.random().toString(36).substring(2, 10),
        userId,
        weakAreas: roadmapData.weakAreas,
        strongAreas: roadmapData.strongAreas,
        plan: roadmapData.plan,
        estimatedReadiness: roadmapData.estimatedReadiness,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      memoryDb.roadmaps.push(savedRoadmap);
    } else {
      // Clear previous roadmaps
      await prisma.userRoadmap.deleteMany({ where: { userId } });

      savedRoadmap = await prisma.userRoadmap.create({
        data: {
          userId,
          weakAreas: roadmapData.weakAreas,
          strongAreas: roadmapData.strongAreas,
          plan: roadmapData.plan,
          estimatedReadiness: roadmapData.estimatedReadiness
        }
      });
    }

    res.status(200).json({
      success: true,
      message: 'Study roadmap generated successfully.',
      roadmap: savedRoadmap
    });
  } catch (error) {
    next(error);
  }
};

// 2. Fetch User Roadmap
export const getUserRoadmap = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw new ApiError(401, 'Unauthorized');

    let roadmap: any;

    if (isDbOffline()) {
      roadmap = memoryDb.roadmaps.find(r => r.userId === userId);
    } else {
      roadmap = await prisma.userRoadmap.findFirst({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      });
    }

    if (!roadmap) {
      return res.status(200).json({
        success: true,
        roadmap: null,
        message: 'No study roadmap has been generated yet.'
      });
    }

    res.status(200).json({
      success: true,
      roadmap
    });
  } catch (error) {
    next(error);
  }
};
