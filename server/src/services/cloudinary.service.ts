import fs from 'fs';
import path from 'path';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary';
import { logger } from '../utils/logger';

export const uploadFile = async (localFilePath: string, folderName: string = 'resumes'): Promise<string> => {
  try {
    if (!fs.existsSync(localFilePath)) {
      throw new Error(`Local file not found for upload: ${localFilePath}`);
    }

    if (isCloudinaryConfigured()) {
      logger.info(`Uploading file ${localFilePath} to Cloudinary...`);
      const result = await cloudinary.uploader.upload(localFilePath, {
        folder: `interviewace/${folderName}`,
        resource_type: 'raw', // PDF needs to be uploaded as 'raw' or 'auto'
      });
      
      // Remove file from local temp folder asynchronously
      fs.unlink(localFilePath, (err) => {
        if (err) logger.error(`Error deleting local temp file ${localFilePath}`, err);
      });

      return result.secure_url;
    } else {
      logger.info(`Cloudinary not configured. Serving file locally.`);
      // Return a path that is accessible via Express static serving
      const filename = path.basename(localFilePath);
      const port = process.env.PORT || '5000';
      const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
      const backendUrl = clientUrl.replace('5173', port); // Fallback replace to get standard backend port
      return `${backendUrl}/uploads/${filename}`;
    }
  } catch (error) {
    logger.error('Failed to upload file', error);
    throw error;
  }
};
