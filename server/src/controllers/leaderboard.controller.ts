import { Response, NextFunction } from 'express';
import prisma from '../config/db';
import { memoryDb, isDbOffline } from '../utils/mockDb';
import { ApiError } from '../middleware/error.middleware';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

// 1. Get Leaderboard Standings
export const getLeaderboard = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    let standings: any[] = [];
    let currentUserRank = 0;

    if (isDbOffline()) {
      standings = [...memoryDb.leaderboard].sort((a, b) => b.xp - a.xp);
      // Map user details to mock standings for rendering names
      standings = standings.map((item, index) => {
        const user = memoryDb.users.find(u => u.id === item.userId);
        return {
          ...item,
          rank: index + 1,
          name: user ? user.profile.name : item.name || 'Anonymous Coder',
          avatarUrl: user ? user.profile.avatarUrl : null
        };
      });

      currentUserRank = standings.findIndex(s => s.userId === userId) + 1;
    } else {
      const dbStandings = await prisma.leaderboard.findMany({
        orderBy: { xp: 'desc' },
        take: 50,
        include: {
          user: {
            include: { profile: true }
          }
        }
      });

      standings = dbStandings.map((item, index) => ({
        id: item.id,
        userId: item.userId,
        xp: item.xp,
        points: item.points,
        rank: index + 1,
        name: item.user.profile?.name || 'Anonymous Coder',
        avatarUrl: item.user.profile?.avatarUrl || null
      }));

      // Calculate current user rank in DB
      const userLeaderboardEntry = await prisma.leaderboard.findUnique({
        where: { userId }
      });
      if (userLeaderboardEntry) {
        const higherCount = await prisma.leaderboard.count({
          where: { xp: { gt: userLeaderboardEntry.xp } }
        });
        currentUserRank = higherCount + 1;
      }
    }

    res.status(200).json({
      success: true,
      standings,
      currentUserRank
    });
  } catch (error) {
    next(error);
  }
};

// 2. Fetch Notifications
export const getNotifications = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw new ApiError(401, 'Unauthorized');

    let notifications: any[] = [];

    if (isDbOffline()) {
      notifications = memoryDb.notifications.filter(n => n.userId === userId);
    } else {
      notifications = await prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      });
    }

    res.status(200).json({
      success: true,
      notifications
    });
  } catch (error) {
    next(error);
  }
};

// 3. Mark notifications as read
export const markNotificationsAsRead = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw new ApiError(401, 'Unauthorized');

    if (isDbOffline()) {
      memoryDb.notifications
        .filter(n => n.userId === userId)
        .forEach(n => { n.isRead = true; });
    } else {
      await prisma.notification.updateMany({
        where: { userId, isRead: false },
        data: { isRead: true }
      });
    }

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read.'
    });
  } catch (error) {
    next(error);
  }
};

// 4. Fetch User Achievements
export const getAchievements = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw new ApiError(401, 'Unauthorized');

    let achievements: any[] = [];
    if (isDbOffline()) {
      achievements = memoryDb.achievements.filter(a => a.userId === userId);
    } else {
      achievements = await prisma.userAchievement.findMany({
        where: { userId },
        orderBy: { unlockedAt: 'desc' }
      });
    }

    res.status(200).json({
      success: true,
      achievements
    });
  } catch (error) {
    next(error);
  }
};
