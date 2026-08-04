import { Router } from 'express';
import { getStats, listUsers, toggleUserVerification, deleteUser, addQuestion, deleteQuestion, getQuestionBank } from '../controllers/admin.controller';
import { authMiddleware, requireRole } from '../middleware/auth.middleware';
import { Role } from '@prisma/client';

const router = Router();

// Secure all admin routes
router.use(authMiddleware);
router.use(requireRole([Role.ADMIN]));

router.get('/stats', getStats);
router.get('/users', listUsers);
router.post('/users/:id/toggle-verify', toggleUserVerification);
router.delete('/users/:id', deleteUser);

router.get('/questions', getQuestionBank);
router.post('/questions', addQuestion);
router.delete('/questions/:id', deleteQuestion);

export default router;
