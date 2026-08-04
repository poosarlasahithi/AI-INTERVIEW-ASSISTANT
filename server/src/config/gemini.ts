import { GoogleGenerativeAI } from '@google/generative-ai';
import { logger } from '../utils/logger';

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  logger.warn('GEMINI_API_KEY is not defined in environment variables. AI features will fail.');
}

const ai = new GoogleGenerativeAI(apiKey || 'dummy-key-fallback');

export { ai };
