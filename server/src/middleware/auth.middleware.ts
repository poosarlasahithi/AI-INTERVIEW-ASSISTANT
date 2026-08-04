import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { ApiError } from './error.middleware';
import prisma from '../config/db';
import { Request } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: Role;
  };
}

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key-change-in-production-12345';

export const authMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'Access denied. No token provided.');
    }

    const token = authHeader.split(' ')[1];
    
    // Check if session exists in DB
    const dbSession = await prisma.session.findUnique({
      where: { token },
      include: { user: true }
    });

    if (!dbSession || dbSession.expiresAt < new Date()) {
      // Clean up expired sessions
      if (dbSession) {
        await prisma.session.delete({ where: { token } }).catch(() => {});
      }
      throw new ApiError(401, 'Session invalid or expired.');
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string; role: Role };
      req.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role,
      };
      next();
    } catch {
      throw new ApiError(401, 'Invalid authentication token.');
    }
  } catch (error) {
    next(error);
  }
};

export const requireRole = (roles: Role[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new ApiError(401, 'Authentication required.');
      }
      if (!roles.includes(req.user.role)) {
        throw new ApiError(403, 'Access denied. Insufficient permissions.');
      }
      next();
    } catch (error) {
      next(error);
    }
  };
};
