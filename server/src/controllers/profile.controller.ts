import { Response, NextFunction } from 'express';
import prisma from '../config/db';
import { memoryDb, isDbOffline } from '../utils/mockDb';
import { ApiError } from '../middleware/error.middleware';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

// 1. Get Profile
export const getProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw new ApiError(401, 'Unauthorized');

    let profile;
    let achievements: any[] = [];
    
    if (isDbOffline()) {
      const user = memoryDb.users.find(u => u.id === userId);
      if (!user) throw new ApiError(404, 'User not found');
      profile = user.profile;
      achievements = memoryDb.achievements.filter(a => a.userId === userId);
    } else {
      const dbProfile = await prisma.profile.findUnique({
        where: { userId },
        include: {
          user: {
            select: {
              email: true,
              role: true,
              achievements: true
            }
          }
        }
      });
      if (!dbProfile) throw new ApiError(404, 'Profile not found');
      profile = dbProfile;
      achievements = dbProfile.user.achievements;
    }

    res.status(200).json({
      success: true,
      profile,
      achievements
    });
  } catch (error) {
    next(error);
  }
};

// 2. Update Profile
export const updateProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw new ApiError(401, 'Unauthorized');

    const { name, college, degree, gradYear, skills, linkedin, github, portfolio } = req.body;

    let updatedProfile;

    if (isDbOffline()) {
      const userIdx = memoryDb.users.findIndex(u => u.id === userId);
      if (userIdx === -1) throw new ApiError(404, 'User not found');
      
      const currentProfile = memoryDb.users[userIdx].profile;
      const updated = {
        ...currentProfile,
        name: name !== undefined ? name : currentProfile.name,
        college: college !== undefined ? college : currentProfile.college,
        degree: degree !== undefined ? degree : currentProfile.degree,
        gradYear: gradYear !== undefined ? parseInt(gradYear) : currentProfile.gradYear,
        skills: skills !== undefined ? (Array.isArray(skills) ? skills : JSON.parse(skills)) : currentProfile.skills,
        linkedin: linkedin !== undefined ? linkedin : currentProfile.linkedin,
        github: github !== undefined ? github : currentProfile.github,
        portfolio: portfolio !== undefined ? portfolio : currentProfile.portfolio,
        updatedAt: new Date()
      };
      
      memoryDb.users[userIdx].profile = updated;
      
      // Sync leaderboard username denormalization
      const leadIdx = memoryDb.leaderboard.findIndex(l => l.userId === userId);
      if (leadIdx !== -1) {
        memoryDb.leaderboard[leadIdx].name = updated.name;
      }
      
      updatedProfile = updated;
    } else {
      updatedProfile = await prisma.profile.update({
        where: { userId },
        data: {
          name,
          college,
          degree,
          gradYear: gradYear ? parseInt(gradYear) : undefined,
          skills: skills ? (Array.isArray(skills) ? skills : JSON.parse(skills)) : undefined,
          linkedin,
          github,
          portfolio
        }
      });
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      profile: updatedProfile
    });
  } catch (error) {
    next(error);
  }
};
