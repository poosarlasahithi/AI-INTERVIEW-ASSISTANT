import { Response, NextFunction } from 'express';
import prisma from '../config/db';
import { memoryDb, isDbOffline } from '../utils/mockDb';
import { ApiError } from '../middleware/error.middleware';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { QuestionType, Role } from '@prisma/client';

// 1. Get Platform Stats
export const getStats = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    let usersCount = 0;
    let resumesCount = 0;
    let practiceCount = 0;
    let mockSessionsCount = 0;
    let questionsCount = 0;

    if (isDbOffline()) {
      usersCount = memoryDb.users.length;
      resumesCount = memoryDb.resumeAnalyses.length;
      practiceCount = memoryDb.practiceHistory.length;
      mockSessionsCount = memoryDb.interviewSessions.length;
      questionsCount = memoryDb.questions.length;
    } else {
      usersCount = await prisma.user.count();
      resumesCount = await prisma.resumeAnalysis.count();
      practiceCount = await prisma.practiceHistory.count();
      mockSessionsCount = await prisma.interviewSession.count();
      questionsCount = await prisma.question.count();
    }

    res.status(200).json({
      success: true,
      stats: {
        usersCount,
        resumesCount,
        practiceCount,
        mockSessionsCount,
        questionsCount
      }
    });
  } catch (error) {
    next(error);
  }
};

// 2. List Users
export const listUsers = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    let users: any[] = [];

    if (isDbOffline()) {
      users = memoryDb.users.map(u => ({
        id: u.id,
        email: u.email,
        role: u.role,
        isVerified: u.isVerified,
        createdAt: u.createdAt,
        name: u.profile?.name || 'User'
      }));
    } else {
      const dbUsers = await prisma.user.findMany({
        include: { profile: { select: { name: true } } }
      });
      users = dbUsers.map(u => ({
        id: u.id,
        email: u.email,
        role: u.role,
        isVerified: u.isVerified,
        createdAt: u.createdAt,
        name: u.profile?.name || 'User'
      }));
    }

    res.status(200).json({
      success: true,
      users
    });
  } catch (error) {
    next(error);
  }
};

// 3. Suspend / Verify User Access Toggle
export const toggleUserVerification = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    let updatedUser: any;

    if (isDbOffline()) {
      const idx = memoryDb.users.findIndex(u => u.id === id);
      if (idx === -1) throw new ApiError(404, 'User not found.');
      
      memoryDb.users[idx].isVerified = !memoryDb.users[idx].isVerified;
      updatedUser = memoryDb.users[idx];
    } else {
      const user = await prisma.user.findUnique({ where: { id } });
      if (!user) throw new ApiError(404, 'User not found.');

      updatedUser = await prisma.user.update({
        where: { id },
        data: { isVerified: !user.isVerified }
      });
    }

    res.status(200).json({
      success: true,
      message: `User verification status toggled to: ${updatedUser.isVerified}`,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        isVerified: updatedUser.isVerified
      }
    });
  } catch (error) {
    next(error);
  }
};

// 4. Delete User
export const deleteUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (isDbOffline()) {
      const idx = memoryDb.users.findIndex(u => u.id === id);
      if (idx === -1) throw new ApiError(404, 'User not found.');
      
      memoryDb.users.splice(idx, 1);
      // Clean up dependencies in memoryDb
      memoryDb.leaderboard = memoryDb.leaderboard.filter(l => l.userId !== id);
      memoryDb.practiceHistory = memoryDb.practiceHistory.filter(h => h.userId !== id);
      memoryDb.interviewSessions = memoryDb.interviewSessions.filter(s => s.userId !== id);
    } else {
      await prisma.user.delete({ where: { id } });
    }

    res.status(200).json({
      success: true,
      message: 'User deleted from the platform.'
    });
  } catch (error) {
    next(error);
  }
};

// 5. Get Question Bank
export const getQuestionBank = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    let questions: any[] = [];

    if (isDbOffline()) {
      questions = memoryDb.questions;
    } else {
      questions = await prisma.question.findMany({
        orderBy: { createdAt: 'desc' }
      });
    }

    res.status(200).json({
      success: true,
      questions
    });
  } catch (error) {
    next(error);
  }
};

// 6. Add Custom Question
export const addQuestion = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { type, questionText, difficulty, topic, language, constraints, examples, hints, referenceAnswer, options, companyTags } = req.body;

    if (!type || !questionText || !difficulty || !topic) {
      throw new ApiError(400, 'Required: type, questionText, difficulty, and topic.');
    }

    let savedQuestion: any;

    if (isDbOffline()) {
      savedQuestion = {
        id: 'q-custom-' + Math.random().toString(36).substring(2, 10),
        type: type as QuestionType,
        questionText,
        difficulty,
        topic,
        language: language || null,
        constraints: constraints ? (Array.isArray(constraints) ? constraints : JSON.parse(constraints)) : null,
        examples: examples ? (Array.isArray(examples) ? examples : JSON.parse(examples)) : null,
        hints: hints ? (Array.isArray(hints) ? hints : JSON.parse(hints)) : null,
        referenceAnswer: referenceAnswer || null,
        options: options ? (Array.isArray(options) ? options : JSON.parse(options)) : null,
        companyTags: companyTags ? (Array.isArray(companyTags) ? companyTags : JSON.parse(companyTags)) : [],
        createdAt: new Date(),
        updatedAt: new Date()
      };
      memoryDb.questions.push(savedQuestion);
    } else {
      savedQuestion = await prisma.question.create({
        data: {
          type: type as QuestionType,
          questionText,
          difficulty,
          topic,
          language,
          constraints: constraints ? JSON.parse(JSON.stringify(constraints)) : undefined,
          examples: examples ? JSON.parse(JSON.stringify(examples)) : undefined,
          hints: hints ? JSON.parse(JSON.stringify(hints)) : undefined,
          referenceAnswer,
          options: options ? JSON.parse(JSON.stringify(options)) : undefined,
          companyTags: companyTags || []
        }
      });
    }

    res.status(201).json({
      success: true,
      message: 'Question added to the bank successfully.',
      question: savedQuestion
    });
  } catch (error) {
    next(error);
  }
};

// 7. Delete Question
export const deleteQuestion = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (isDbOffline()) {
      const idx = memoryDb.questions.findIndex(q => q.id === id);
      if (idx === -1) throw new ApiError(404, 'Question not found.');
      
      memoryDb.questions.splice(idx, 1);
    } else {
      await prisma.question.delete({ where: { id } });
    }

    res.status(200).json({
      success: true,
      message: 'Question removed from database.'
    });
  } catch (error) {
    next(error);
  }
};
