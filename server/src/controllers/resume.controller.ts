import { Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import prisma from '../config/db';
import { memoryDb, isDbOffline } from '../utils/mockDb';
import { ApiError } from '../middleware/error.middleware';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { uploadFile } from '../services/cloudinary.service';
import { analyzeResumeText } from '../services/ai.service';
import { generateResumeFeedbackPDF } from '../services/pdf.service';
import { logger } from '../utils/logger';
import { ai } from '../config/gemini';

// 1. Upload & Analyze Resume
export const analyzeResume = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw new ApiError(401, 'Unauthorized');

    if (!req.file) {
      throw new ApiError(400, 'Please upload a PDF resume file.');
    }

    const localFilePath = req.file.path;
    const originalName = req.file.originalname;

    let fileUrl = '';
    let analysisResult: any;

    try {
      // Step A: Upload file to Cloudinary (or local server fallback path)
      fileUrl = await uploadFile(localFilePath, 'resumes');
      logger.info(`Resume uploaded and stored at: ${fileUrl}`);

      // Step B: Extract analysis from Gemini
      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey) {
        logger.info('Performing native PDF analysis via Gemini API...');
        // Prepare base64 buffer for Gemini multi-modal input
        const base64Data = fs.readFileSync(localFilePath).toString('base64');
        const model = ai.getGenerativeModel({
          model: 'gemini-1.5-flash',
          generationConfig: { responseMimeType: 'application/json' },
        });

        const prompt = `
          You are an expert tech recruiter and resume reviewer. 
          Analyze the attached resume PDF document. Evaluate its ATS score, grammar quality, list of technical skills, missing skills for a standard software engineer role, formatting suggestions, actionable recommendations, a brief summary, strengths, and weaknesses.
          
          Respond in JSON structure:
          {
            "atsScore": number (out of 100),
            "grammarScore": number (out of 100),
            "technicalSkills": string[],
            "missingSkills": string[],
            "formattingFeedback": string[],
            "suggestions": string[],
            "summary": string,
            "strengths": string[],
            "weaknesses": string[]
          }
        `;

        const result = await model.generateContent([
          {
            inlineData: {
              data: base64Data,
              mimeType: 'application/pdf'
            }
          },
          prompt
        ]);

        const responseText = (await result.response).text().trim();
        analysisResult = JSON.parse(responseText);
      } else {
        // Fallback to text prompt analyzer
        analysisResult = await analyzeResumeText(`Uploaded Resume: ${originalName}`);
      }
    } catch (err) {
      logger.error('Gemini PDF analysis failed, using mock resume analysis fallback.', err);
      analysisResult = await analyzeResumeText(`Uploaded Resume: ${originalName}`);
    } finally {
      // Clean up uploaded file if it was not already deleted by Cloudinary handler
      if (fs.existsSync(localFilePath)) {
        fs.unlink(localFilePath, () => {});
      }
    }

    // Step C: Save to Database
    let savedAnalysis: any;

    if (isDbOffline()) {
      savedAnalysis = {
        id: 'anal-' + Math.random().toString(36).substring(2, 10),
        userId,
        resumeUrl: fileUrl || 'https://example.com/mock-resume.pdf',
        resumeName: originalName,
        ...analysisResult,
        createdAt: new Date()
      };
      
      memoryDb.resumeAnalyses.push(savedAnalysis);
      
      // Update User Profile Resume Details
      const userIdx = memoryDb.users.findIndex(u => u.id === userId);
      if (userIdx !== -1) {
        memoryDb.users[userIdx].profile.resumeUrl = savedAnalysis.resumeUrl;
        memoryDb.users[userIdx].profile.resumeName = originalName;
        // Award XP and points for resume upload
        memoryDb.users[userIdx].profile.xp += 100;
        memoryDb.users[userIdx].profile.points += 30;
        
        // Add achievement if first time uploading
        const hasUploadBadge = memoryDb.achievements.some(a => a.userId === userId && a.badgeName === 'Resume Builder');
        if (!hasUploadBadge) {
          memoryDb.achievements.push({
            id: 'ach-' + Math.random().toString(),
            userId,
            badgeName: 'Resume Builder',
            description: 'Uploaded a PDF resume and received AI feedback.',
            iconUrl: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=80&h=80&q=80',
            unlockedAt: new Date()
          });
        }
      }
    } else {
      // PostgreSQL Prisma Saving
      savedAnalysis = await prisma.resumeAnalysis.create({
        data: {
          userId,
          resumeUrl: fileUrl,
          resumeName: originalName,
          atsScore: analysisResult.atsScore,
          grammarScore: analysisResult.grammarScore,
          technicalSkills: analysisResult.technicalSkills,
          missingSkills: analysisResult.missingSkills,
          formattingFeedback: analysisResult.formattingFeedback,
          suggestions: analysisResult.suggestions,
          summary: analysisResult.summary,
          strengths: analysisResult.strengths,
          weaknesses: analysisResult.weaknesses
        }
      });

      // Update Profile resume link
      await prisma.profile.update({
        where: { userId },
        data: {
          resumeUrl: fileUrl,
          resumeName: originalName,
          xp: { increment: 100 },
          points: { increment: 30 }
        }
      });

      // Award achievement
      const existingBadge = await prisma.userAchievement.findFirst({
        where: { userId, badgeName: 'Resume Builder' }
      });
      
      if (!existingBadge) {
        await prisma.userAchievement.create({
          data: {
            userId,
            badgeName: 'Resume Builder',
            description: 'Uploaded a PDF resume and received AI feedback.',
            iconUrl: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=80&h=80&q=80'
          }
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Resume analyzed successfully.',
      analysis: savedAnalysis
    });
  } catch (error) {
    next(error);
  }
};

// 2. Fetch Resume History
export const getResumeHistory = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw new ApiError(401, 'Unauthorized');

    let history: any[] = [];
    if (isDbOffline()) {
      history = memoryDb.resumeAnalyses.filter(r => r.userId === userId);
    } else {
      history = await prisma.resumeAnalysis.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      });
    }

    res.status(200).json({
      success: true,
      history
    });
  } catch (error) {
    next(error);
  }
};

// 3. Download Feedback PDF report
export const downloadAnalysisPDF = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    let analysis: any;

    if (isDbOffline()) {
      analysis = memoryDb.resumeAnalyses.find(r => r.id === id);
    } else {
      analysis = await prisma.resumeAnalysis.findUnique({
        where: { id }
      });
    }

    if (!analysis) throw new ApiError(404, 'Resume analysis record not found.');

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Resume_Feedback_${analysis.resumeName.replace(/\s+/g, '_')}`);

    generateResumeFeedbackPDF({
      resumeName: analysis.resumeName,
      atsScore: analysis.atsScore,
      grammarScore: analysis.grammarScore,
      technicalSkills: Array.isArray(analysis.technicalSkills) ? analysis.technicalSkills : JSON.parse(analysis.technicalSkills as string),
      missingSkills: Array.isArray(analysis.missingSkills) ? analysis.missingSkills : JSON.parse(analysis.missingSkills as string),
      formattingFeedback: Array.isArray(analysis.formattingFeedback) ? analysis.formattingFeedback : JSON.parse(analysis.formattingFeedback as string),
      suggestions: Array.isArray(analysis.suggestions) ? analysis.suggestions : JSON.parse(analysis.suggestions as string),
      summary: analysis.summary,
      strengths: Array.isArray(analysis.strengths) ? analysis.strengths : JSON.parse(analysis.strengths as string),
      weaknesses: Array.isArray(analysis.weaknesses) ? analysis.weaknesses : JSON.parse(analysis.weaknesses as string)
    }, res);

  } catch (error) {
    next(error);
  }
};
