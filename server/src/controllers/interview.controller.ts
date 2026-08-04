import { Response, NextFunction } from 'express';
import prisma from '../config/db';
import { memoryDb, isDbOffline } from '../utils/mockDb';
import { ApiError } from '../middleware/error.middleware';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { evaluateAnswer, generateQuestions, generateMockReport } from '../services/ai.service';
import { Role, QuestionType, Type } from '@prisma/client';
import { logger } from '../utils/logger';
import { ai } from '../config/gemini';

// 1. Generate HR / Tech Questions dynamically using Gemini
export const generatePracticeQuestions = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { type, topic, difficulty, language, role, company, count } = req.body;

    if (!type || !topic || !difficulty) {
      throw new ApiError(400, 'Please specify type (MCQ/CODING/SCENARIO/BEHAVIORAL/SYSTEM_DESIGN), topic, and difficulty.');
    }

    const targetCount = count ? parseInt(count) : 3;

    // Use Gemini generator
    const questions = await generateQuestions({
      type: type as QuestionType,
      topic,
      difficulty,
      role: role || 'Software Developer',
      company,
      count: targetCount
    });

    res.status(200).json({
      success: true,
      questions
    });
  } catch (error) {
    next(error);
  }
};

// 2. Submit HR or Technical Answer for AI Evaluation
export const submitPracticeAnswer = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw new ApiError(401, 'Unauthorized');

    const { type, topic, difficulty, question, studentAnswer, language } = req.body;

    if (!type || !topic || !difficulty || !question || !studentAnswer) {
      throw new ApiError(400, 'Required: type (HR/TECH), topic, difficulty, question text, and student answer.');
    }

    const evaluation = await evaluateAnswer(question, studentAnswer, type as 'HR' | 'TECH');

    // Save to practice history and award XP
    const earnedXp = 50;
    const earnedPoints = 15;

    let savedRecord: any;

    if (isDbOffline()) {
      savedRecord = {
        id: 'prac-' + Math.random().toString(36).substring(2, 10),
        userId,
        type: type as Type,
        language: language || null,
        topic,
        difficulty,
        question,
        studentAnswer,
        ...evaluation,
        createdAt: new Date()
      };
      memoryDb.practiceHistory.push(savedRecord);

      // Award XP
      const userIdx = memoryDb.users.findIndex(u => u.id === userId);
      if (userIdx !== -1) {
        memoryDb.users[userIdx].profile.xp += earnedXp;
        memoryDb.users[userIdx].profile.points += earnedPoints;
        memoryDb.users[userIdx].profile.streak += 1;
        memoryDb.users[userIdx].profile.lastActiveDate = new Date();

        // Sync leaderboard
        const leadIdx = memoryDb.leaderboard.findIndex(l => l.userId === userId);
        if (leadIdx !== -1) {
          memoryDb.leaderboard[leadIdx].xp += earnedXp;
          memoryDb.leaderboard[leadIdx].points += earnedPoints;
        }

        // Add 100 questions solved badge check
        const solvedCount = memoryDb.practiceHistory.filter(p => p.userId === userId).length;
        if (solvedCount >= 10 && !memoryDb.achievements.some(a => a.userId === userId && a.badgeName === 'Practice Master')) {
          memoryDb.achievements.push({
            id: 'ach-' + Math.random().toString(),
            userId,
            badgeName: 'Practice Master',
            description: 'Solved over 10 practice questions on the platform.',
            iconUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=80&h=80&q=80',
            unlockedAt: new Date()
          });
        }
      }
    } else {
      // PostgreSQL Prisma Saving
      savedRecord = await prisma.practiceHistory.create({
        data: {
          userId,
          type: type as Type,
          language: language || null,
          topic,
          difficulty,
          question,
          studentAnswer,
          score: evaluation.score,
          grammarScore: evaluation.grammarScore,
          confidenceScore: evaluation.confidenceScore,
          communicationScore: evaluation.communicationScore,
          professionalismScore: evaluation.professionalismScore,
          improvedAnswer: evaluation.improvedAnswer,
          feedback: evaluation.feedback
        }
      });

      // Update Profile & Streaks
      await prisma.profile.update({
        where: { userId },
        data: {
          xp: { increment: earnedXp },
          points: { increment: earnedPoints },
          streak: { increment: 1 },
          lastActiveDate: new Date()
        }
      });

      // Update Leaderboard
      await prisma.leaderboard.update({
        where: { userId },
        data: {
          xp: { increment: earnedXp },
          points: { increment: earnedPoints }
        }
      });

      // Check badge qualification
      const solvedCount = await prisma.practiceHistory.count({ where: { userId } });
      if (solvedCount >= 10) {
        const hasBadge = await prisma.userAchievement.findFirst({
          where: { userId, badgeName: 'Practice Master' }
        });
        if (!hasBadge) {
          await prisma.userAchievement.create({
            data: {
              userId,
              badgeName: 'Practice Master',
              description: 'Solved over 10 practice questions on the platform.',
              iconUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=80&h=80&q=80'
            }
          });
        }
      }
    }

    res.status(200).json({
      success: true,
      evaluation: savedRecord
    });
  } catch (error) {
    next(error);
  }
};

// 3. Start AI Mock Interview Session
export const startMockSession = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw new ApiError(401, 'Unauthorized');

    const { role, experience, difficulty, duration } = req.body;
    if (!role || !experience || !difficulty || !duration) {
      throw new ApiError(400, 'Please specify role, experience tier, difficulty, and session duration.');
    }

    // Initialize clean session
    const transcript = [
      {
        role: 'interviewer',
        text: `Welcome alex! I am your AI interviewer today. We are testing for a ${experience} ${role} role under ${difficulty} settings. Let's begin. Can you briefly summarize your full stack technical background and highlight recent projects?`
      }
    ];

    let session: any;

    if (isDbOffline()) {
      session = {
        id: 'mock-' + Math.random().toString(36).substring(2, 10),
        userId,
        role,
        experience,
        difficulty,
        duration: parseInt(duration),
        status: 'IN_PROGRESS',
        transcript,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      memoryDb.interviewSessions.push(session);
    } else {
      session = await prisma.interviewSession.create({
        data: {
          userId,
          role,
          experience,
          difficulty,
          duration: parseInt(duration),
          status: 'IN_PROGRESS',
          transcript
        }
      });
    }

    res.status(200).json({
      success: true,
      session
    });
  } catch (error) {
    next(error);
  }
};

// 4. Send Student Response & Get Next Mock Question
export const submitMockAnswer = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { sessionId, studentAnswer } = req.body;

    if (!sessionId || !studentAnswer) {
      throw new ApiError(400, 'Session ID and student answer content are required.');
    }

    let session: any;
    if (isDbOffline()) {
      session = memoryDb.interviewSessions.find(s => s.id === sessionId && s.userId === userId);
    } else {
      session = await prisma.interviewSession.findFirst({
        where: { id: sessionId, userId }
      });
    }

    if (!session) throw new ApiError(404, 'Mock interview session not found.');
    if (session.status === 'COMPLETED') throw new ApiError(400, 'This session is already completed.');

    // Parse transcript
    let transcriptList = Array.isArray(session.transcript) 
      ? session.transcript 
      : JSON.parse(session.transcript as string);

    // Append student answer
    transcriptList.push({ role: 'student', text: studentAnswer });

    // Generate follow-up question via Gemini API
    let followUpText = "Thanks for sharing. That makes sense. Let's dig deeper: could you explain the scalability and performance considerations of the database structure you chose in that scenario?";
    
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey) {
        const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const contextPrompt = `
          You are a professional AI Interviewer conducting a mock technical/behavioral interview.
          Role: ${session.role}
          Experience: ${session.experience}
          Difficulty: ${session.difficulty}
          
          Here is the conversation transcript so far:
          ${JSON.stringify(transcriptList)}
          
          Respond with the NEXT logical follow-up question. Keep it concise, engaging, and professional. Ask only ONE question at a time.
        `;

        const result = await model.generateContent(contextPrompt);
        followUpText = (await result.response).text().trim();
      }
    } catch (err) {
      logger.error('Gemini failed to generate follow up question, using static fallback.', err);
    }

    // Append interviewer follow up
    transcriptList.push({ role: 'interviewer', text: followUpText });

    // Update Session
    if (isDbOffline()) {
      const idx = memoryDb.interviewSessions.findIndex(s => s.id === sessionId);
      memoryDb.interviewSessions[idx].transcript = transcriptList;
      memoryDb.interviewSessions[idx].updatedAt = new Date();
      session = memoryDb.interviewSessions[idx];
    } else {
      session = await prisma.interviewSession.update({
        where: { id: sessionId },
        data: {
          transcript: transcriptList,
          updatedAt: new Date()
        }
      });
    }

    res.status(200).json({
      success: true,
      session,
      nextQuestion: followUpText
    });
  } catch (error) {
    next(error);
  }
};

// 5. End Session & Compile final AI Interview Report
export const completeMockSession = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { sessionId } = req.body;

    if (!sessionId) throw new ApiError(400, 'Session ID is required.');

    let session: any;
    if (isDbOffline()) {
      session = memoryDb.interviewSessions.find(s => s.id === sessionId && s.userId === userId);
    } else {
      session = await prisma.interviewSession.findFirst({
        where: { id: sessionId, userId }
      });
    }

    if (!session) throw new ApiError(404, 'Mock interview session not found.');

    const transcriptList = Array.isArray(session.transcript) 
      ? session.transcript 
      : JSON.parse(session.transcript as string);

    // Call Gemini to generate comprehensive evaluation
    const report = await generateMockReport(session.role, session.difficulty, transcriptList);

    const awardXp = 300;
    const awardPoints = 50;

    let updatedSession: any;

    if (isDbOffline()) {
      const idx = memoryDb.interviewSessions.findIndex(s => s.id === sessionId);
      memoryDb.interviewSessions[idx].status = 'COMPLETED';
      memoryDb.interviewSessions[idx].score = report.score;
      memoryDb.interviewSessions[idx].technicalScore = report.technicalScore;
      memoryDb.interviewSessions[idx].communicationScore = report.communicationScore;
      memoryDb.interviewSessions[idx].confidenceScore = report.confidenceScore;
      memoryDb.interviewSessions[idx].behaviorScore = report.behaviorScore;
      memoryDb.interviewSessions[idx].report = report.report;
      memoryDb.interviewSessions[idx].updatedAt = new Date();
      updatedSession = memoryDb.interviewSessions[idx];

      // Award XP
      const userIdx = memoryDb.users.findIndex(u => u.id === userId);
      if (userIdx !== -1) {
        memoryDb.users[userIdx].profile.xp += awardXp;
        memoryDb.users[userIdx].profile.points += awardPoints;
        
        // Add achievement
        const hasMockBadge = memoryDb.achievements.some(a => a.userId === userId && a.badgeName === 'Interview Ace');
        if (!hasMockBadge) {
          memoryDb.achievements.push({
            id: 'ach-' + Math.random().toString(),
            userId,
            badgeName: 'Interview Ace',
            description: 'Successfully completed your first AI mock interview session.',
            iconUrl: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=80&h=80&q=80',
            unlockedAt: new Date()
          });
        }
      }
    } else {
      updatedSession = await prisma.interviewSession.update({
        where: { id: sessionId },
        data: {
          status: 'COMPLETED',
          score: report.score,
          technicalScore: report.technicalScore,
          communicationScore: report.communicationScore,
          confidenceScore: report.confidenceScore,
          behaviorScore: report.behaviorScore,
          report: report.report
        }
      });

      // Award XP
      await prisma.profile.update({
        where: { userId },
        data: {
          xp: { increment: awardXp },
          points: { increment: awardPoints }
        }
      });

      // Update Leaderboard
      await prisma.leaderboard.update({
        where: { userId },
        data: {
          xp: { increment: awardXp },
          points: { increment: awardPoints }
        }
      });

      // Grant badge
      const hasBadge = await prisma.userAchievement.findFirst({
        where: { userId, badgeName: 'Interview Ace' }
      });
      if (!hasBadge) {
        await prisma.userAchievement.create({
          data: {
            userId: userId as string,
            badgeName: 'Interview Ace',
            description: 'Successfully completed your first AI mock interview session.',
            iconUrl: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=80&h=80&q=80'
          }
        });
      }
    }

    res.status(200).json({
      success: true,
      session: updatedSession
    });
  } catch (error) {
    next(error);
  }
};

// 6. Toggle Bookmark
export const toggleBookmark = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw new ApiError(401, 'Unauthorized');

    const { questionId } = req.body;
    if (!questionId) throw new ApiError(400, 'Question ID is required.');

    let isBookmarked = false;

    if (isDbOffline()) {
      const idx = memoryDb.bookmarks.findIndex(b => b.userId === userId && b.questionId === questionId);
      if (idx !== -1) {
        memoryDb.bookmarks.splice(idx, 1);
        isBookmarked = false;
      } else {
        memoryDb.bookmarks.push({ id: Math.random().toString(), userId, questionId, createdAt: new Date() });
        isBookmarked = true;
      }
    } else {
      const existing = await prisma.bookmark.findFirst({
        where: { userId, questionId }
      });

      if (existing) {
        await prisma.bookmark.delete({
          where: { id: existing.id }
        });
        isBookmarked = false;
      } else {
        await prisma.bookmark.create({
          data: { userId, questionId }
        });
        isBookmarked = true;
      }
    }

    res.status(200).json({
      success: true,
      bookmarked: isBookmarked,
      message: isBookmarked ? 'Question bookmarked.' : 'Bookmark removed.'
    });
  } catch (error) {
    next(error);
  }
};

// 7. Get user practice history list
export const getPracticeHistoryList = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw new ApiError(401, 'Unauthorized');

    let history: any[] = [];
    let mocks: any[] = [];

    if (isDbOffline()) {
      history = memoryDb.practiceHistory.filter(h => h.userId === userId);
      mocks = memoryDb.interviewSessions.filter(m => m.userId === userId);
    } else {
      history = await prisma.practiceHistory.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      });
      mocks = await prisma.interviewSession.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      });
    }

    res.status(200).json({
      success: true,
      practiceHistory: history,
      mockHistory: mocks
    });
  } catch (error) {
    next(error);
  }
};
