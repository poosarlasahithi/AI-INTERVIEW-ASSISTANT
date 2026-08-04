import { Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';
import prisma from '../config/db';
import { memoryDb, isDbOffline } from '../utils/mockDb';
import { ApiError } from '../middleware/error.middleware';
import { logger } from '../utils/logger';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key-change-in-production-12345';
const JWT_EXPIRES_IN = '7d';

const generateTokenAndSession = async (userId: string, email: string, role: Role): Promise<string> => {
  const token = jwt.sign({ id: userId, email, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7 days from now

  if (isDbOffline()) {
    memoryDb.sessions.push({ id: Math.random().toString(), userId, token, expiresAt });
  } else {
    await prisma.session.create({
      data: { userId, token, expiresAt }
    });
  }

  return token;
};

// 1. Signup
export const signup = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      throw new ApiError(400, 'Please provide all required fields (email, password, name).');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const verificationToken = Math.random().toString(36).substring(2, 15);

    let user;
    if (isDbOffline()) {
      const existing = memoryDb.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (existing) throw new ApiError(400, 'User already exists with this email.');

      user = {
        id: 'u-' + Math.random().toString(36).substring(2, 10),
        email: email.toLowerCase(),
        passwordHash,
        role: Role.STUDENT,
        isVerified: false,
        verificationToken,
        createdAt: new Date(),
        updatedAt: new Date(),
        profile: {
          id: 'p-' + Math.random().toString(36).substring(2, 10),
          name,
          xp: 0,
          points: 0,
          streak: 0,
          skills: [],
          createdAt: new Date(),
          updatedAt: new Date()
        }
      };
      
      memoryDb.users.push(user);
      memoryDb.leaderboard.push({
        id: 'lead-' + user.id,
        userId: user.id,
        xp: 0,
        points: 0,
        rank: memoryDb.leaderboard.length + 1,
        name,
        updatedAt: new Date()
      });
    } else {
      const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
      if (existing) throw new ApiError(400, 'User already exists with this email.');

      user = await prisma.user.create({
        data: {
          email: email.toLowerCase(),
          passwordHash,
          verificationToken,
          role: Role.STUDENT,
          profile: {
            create: {
              name,
              xp: 0,
              points: 0,
              streak: 0,
              skills: []
            }
          },
          leaderboard: {
            create: {
              xp: 0,
              points: 0
            }
          }
        },
        include: { profile: true }
      });
    }

    logger.info(`User registered successfully: ${email}. Verification token: ${verificationToken}`);

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please verify your email.',
      verificationToken // Returning token for easy offline mockup testing
    });
  } catch (error) {
    next(error);
  }
};

// 2. Login
export const login = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new ApiError(400, 'Please provide email and password.');
    }

    let user;
    if (isDbOffline()) {
      user = memoryDb.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    } else {
      user = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
        include: { profile: true }
      });
    }

    if (!user || !user.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    const token = await generateTokenAndSession(user.id, user.email, user.role);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        profile: user.profile
      }
    });
  } catch (error) {
    next(error);
  }
};

// 3. Email Verification
export const verifyEmail = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { token } = req.query;
    if (!token) throw new ApiError(400, 'Verification token is required.');

    let success = false;
    if (isDbOffline()) {
      const idx = memoryDb.users.findIndex(u => u.verificationToken === token);
      if (idx !== -1) {
        memoryDb.users[idx].isVerified = true;
        memoryDb.users[idx].verificationToken = null;
        success = true;
      }
    } else {
      const user = await prisma.user.findFirst({
        where: { verificationToken: token as string }
      });
      if (user) {
        await prisma.user.update({
          where: { id: user.id },
          data: { isVerified: true, verificationToken: null }
        });
        success = true;
      }
    }

    if (!success) throw new ApiError(400, 'Invalid or expired verification token.');

    res.status(200).json({
      success: true,
      message: 'Email verified successfully. You can now login.'
    });
  } catch (error) {
    next(error);
  }
};

// 4. Forgot Password Request
export const forgotPassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { email } = req.body;
    if (!email) throw new ApiError(400, 'Email address is required.');

    const token = Math.random().toString(36).substring(2, 15);
    const expiry = new Date(Date.now() + 3600000); // 1 hour

    let success = false;
    if (isDbOffline()) {
      const idx = memoryDb.users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
      if (idx !== -1) {
        memoryDb.users[idx].resetToken = token;
        memoryDb.users[idx].resetTokenExpiry = expiry;
        success = true;
      }
    } else {
      const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
      if (user) {
        await prisma.user.update({
          where: { id: user.id },
          data: { resetToken: token, resetTokenExpiry: expiry }
        });
        success = true;
      }
    }

    if (!success) {
      // Return 200 for security, not revealing user existence
      return res.status(200).json({
        success: true,
        message: 'If the email exists, a password reset link has been dispatched.'
      });
    }

    logger.info(`Password reset requested for ${email}. Token: ${token}`);

    res.status(200).json({
      success: true,
      message: 'Password reset instructions sent.',
      resetToken: token // Returning reset token for easy local dev testing
    });
  } catch (error) {
    next(error);
  }
};

// 5. Reset Password Execution
export const resetPassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      throw new ApiError(400, 'Token and new password are required.');
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    let success = false;

    if (isDbOffline()) {
      const idx = memoryDb.users.findIndex(u => 
        u.resetToken === token && 
        u.resetTokenExpiry && 
        u.resetTokenExpiry > new Date()
      );
      if (idx !== -1) {
        memoryDb.users[idx].passwordHash = passwordHash;
        memoryDb.users[idx].resetToken = null;
        memoryDb.users[idx].resetTokenExpiry = null;
        success = true;
      }
    } else {
      const user = await prisma.user.findFirst({
        where: {
          resetToken: token,
          resetTokenExpiry: { gt: new Date() }
        }
      });
      if (user) {
        await prisma.user.update({
          where: { id: user.id },
          data: {
            passwordHash,
            resetToken: null,
            resetTokenExpiry: null
          }
        });
        success = true;
      }
    }

    if (!success) throw new ApiError(400, 'Invalid or expired password reset token.');

    res.status(200).json({
      success: true,
      message: 'Password reset successfully. You can now login.'
    });
  } catch (error) {
    next(error);
  }
};

// 6. Google Login callback validator
export const googleLogin = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { tokenId, email, name, avatarUrl } = req.body;
    if (!email) throw new ApiError(400, 'Google Login requires a valid email payload.');

    let user;
    if (isDbOffline()) {
      let existing = memoryDb.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (!existing) {
        existing = {
          id: 'u-google-' + Math.random().toString(36).substring(2, 10),
          email: email.toLowerCase(),
          role: Role.STUDENT,
          isVerified: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          profile: {
            id: 'p-google-' + Math.random().toString(36).substring(2, 10),
            name: name || 'Google User',
            avatarUrl: avatarUrl || '',
            xp: 0,
            points: 0,
            streak: 1,
            skills: [],
            createdAt: new Date(),
            updatedAt: new Date()
          }
        };
        memoryDb.users.push(existing);
        memoryDb.leaderboard.push({
          id: 'lead-' + existing.id,
          userId: existing.id,
          xp: 0,
          points: 0,
          rank: memoryDb.leaderboard.length + 1,
          name: existing.profile.name,
          updatedAt: new Date()
        });
      }
      user = existing;
    } else {
      let existing = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
        include: { profile: true }
      });

      if (!existing) {
        existing = await prisma.user.create({
          data: {
            email: email.toLowerCase(),
            isVerified: true,
            role: Role.STUDENT,
            profile: {
              create: {
                name: name || 'Google User',
                avatarUrl: avatarUrl || '',
                xp: 0,
                points: 0,
                streak: 1,
                skills: []
              }
            },
            leaderboard: {
              create: {
                xp: 0,
                points: 0
              }
            }
          },
          include: { profile: true }
        });
      }
      user = existing;
    }

    const token = await generateTokenAndSession(user.id, user.email, user.role);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        profile: user.profile
      }
    });
  } catch (error) {
    next(error);
  }
};

// 7. Check current session status
export const checkSession = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new ApiError(401, 'Session invalid or user not authenticated.');

    let user;
    if (isDbOffline()) {
      user = memoryDb.users.find(u => u.id === req.user?.id);
    } else {
      user = await prisma.user.findUnique({
        where: { id: req.user.id },
        include: { profile: true }
      });
    }

    if (!user) throw new ApiError(404, 'User account not found.');

    res.status(200).json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        profile: user.profile
      }
    });
  } catch (error) {
    next(error);
  }
};

// 8. Logout / Clear sessions
export const logout = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      if (isDbOffline()) {
        const idx = memoryDb.sessions.findIndex(s => s.token === token);
        if (idx !== -1) memoryDb.sessions.splice(idx, 1);
      } else {
        await prisma.session.delete({ where: { token } }).catch(() => {});
      }
    }

    res.status(200).json({
      success: true,
      message: 'Logged out successfully.'
    });
  } catch (error) {
    next(error);
  }
};
