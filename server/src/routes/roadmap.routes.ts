import { Router } from 'express';
import { createUserRoadmap, getUserRoadmap } from '../controllers/roadmap.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.post('/generate', createUserRoadmap);
router.get('/', getUserRoadmap);

export default router;
