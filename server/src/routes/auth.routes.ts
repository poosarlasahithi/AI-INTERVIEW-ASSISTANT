import { Router } from 'express';
import { signup, login, verifyEmail, forgotPassword, resetPassword, googleLogin, checkSession, logout } from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/verify-email', verifyEmail);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/google-login', googleLogin);
router.get('/session', authMiddleware, checkSession);
router.post('/logout', authMiddleware, logout);

export default router;
