import { Router } from 'express';
import authRoutes from './auth.routes';
import profileRoutes from './profile.routes';
import resumeRoutes from './resume.routes';
import interviewRoutes from './interview.routes';
import leaderboardRoutes from './leaderboard.routes';
import roadmapRoutes from './roadmap.routes';
import adminRoutes from './admin.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/resume', resumeRoutes);
router.use('/interview', interviewRoutes);
router.use('/leaderboard', leaderboardRoutes);
router.use('/roadmap', roadmapRoutes);
router.use('/admin', adminRoutes);

export default router;
