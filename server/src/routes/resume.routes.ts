import { Router } from 'express';
import { analyzeResume, getResumeHistory, downloadAnalysisPDF } from '../controllers/resume.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { uploadMiddleware } from '../middleware/upload.middleware';

const router = Router();

router.use(authMiddleware);

router.post('/analyze', uploadMiddleware.single('resume'), analyzeResume);
router.get('/history', getResumeHistory);
router.get('/download/:id', downloadAnalysisPDF);

export default router;
