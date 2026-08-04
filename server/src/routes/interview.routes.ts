import { Router } from 'express';
import { 
  generatePracticeQuestions, 
  submitPracticeAnswer, 
  startMockSession, 
  submitMockAnswer, 
  completeMockSession,
  toggleBookmark,
  getPracticeHistoryList
} from '../controllers/interview.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.use(authMiddleware);

// Practice routes
router.post('/practice/generate', generatePracticeQuestions);
router.post('/practice/submit', submitPracticeAnswer);

// Mock interview routes
router.post('/mock/start', startMockSession);
router.post('/mock/submit-answer', submitMockAnswer);
router.post('/mock/complete', completeMockSession);

// Bookmark / Progress routes
router.post('/bookmark', toggleBookmark);
router.get('/history', getPracticeHistoryList);

export default router;
