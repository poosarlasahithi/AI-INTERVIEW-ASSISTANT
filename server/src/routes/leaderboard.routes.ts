import { Router } from 'express';
import { getLeaderboard, getNotifications, markNotificationsAsRead, getAchievements } from '../controllers/leaderboard.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', getLeaderboard);
router.get('/notifications', getNotifications);
router.post('/notifications/read', markNotificationsAsRead);
router.get('/achievements', getAchievements);

export default router;
