import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import router from './routes';
import { errorHandler } from './middleware/error.middleware';

const app = express();

// Security headers
app.use(helmet({
  crossOriginResourcePolicy: false, // Allows browser fetching local uploads static files
}));

// CORS Configuration
const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
app.use(cors({
  origin: allowedOrigin,
  credentials: true,
}));

// Request parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting (max 100 requests per 15 minutes for security)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

// Serve uploads directory statically for local fallback
const uploadsPath = path.join(process.cwd(), 'uploads');
app.use('/uploads', express.static(uploadsPath));

// Mount main API routes
app.use('/api', router);

// Root landing endpoint for backend status checks
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'InterviewAce AI Backend Service is running.',
    environment: process.env.NODE_ENV,
    databaseOffline: process.env.DB_OFFLINE === 'true'
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;
export { app };
