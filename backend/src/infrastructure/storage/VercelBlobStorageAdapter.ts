import { Injectable } from '@nestjs/common';
import { FileStoragePort, StoredFileResult } from '../../application/ports/out/FileStoragePort';
import { put, del, head } from '@vercel/blob';
import * as path from 'path';

@Injectable()
export class VercelBlobStorageAdapter implements FileStoragePort {
  private readonly logger = console;

  constructor() {
    // Vercel Blob uses BLOB_READ_WRITE_TOKEN from environment
    // It's automatically available in Vercel deployment
    if (!process.env.BLOB_READ_WRITE_TOKEN && process.env.NODE_ENV === 'production') {
      this.logger.warn('BLOB_READ_WRITE_TOKEN not set. File uploads will fail in production.');
    }
  }

  public async saveFile(file: Express.Multer.File, subfolder: string = 'general'): Promise<StoredFileResult> {
    const ext = path.extname(file.originalname);
    const sanitizedBase = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_\u1200-\u137F-]/g, '_');
    const uniqueFileName = `${Date.now()}_${sanitizedBase}${ext}`;
    const pathname = `${subfolder}/${uniqueFileName}`;

    try {
      const blob = await put(pathname, file.buffer, {
        access: 'public',
        contentType: file.mimetype || this.getContentType(ext),
        addRandomSuffix: false, // We already have unique names
      });

      this.logger.log(`File uploaded to Vercel Blob: ${blob.url}`);

      // Store the blob URL as filePath for database reference
      // We'll use the URL directly for downloads
      return {
        filePath: blob.url, // Full URL stored in DB
        fileName: file.originalname,
        fileSize: file.size,
        mimeType: file.mimetype,
      };
    } catch (error: any) {
      this.logger.error(`Vercel Blob upload error: ${error.message}`);
      throw new Error(`Failed to upload file to Vercel Blob: ${error.message}`);
    }
  }

  public async deleteFile(filePath: string): Promise<void> {
    try {
      // filePath is the full blob URL
      await del(filePath);
      this.logger.log(`File deleted from Vercel Blob: ${filePath}`);
    } catch (error: any) {
      this.logger.error(`Vercel Blob delete error: ${error.message}`);
      // Don't throw - file might already be deleted
    }
  }

  public getAbsolutePath(filePath: string): string {
    // filePath is already the full public URL
    return filePath;
  }

  private getContentType(ext: string): string {
    const types: Record<string, string> = {
      '.pdf': 'application/pdf',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.xls': 'application/vnd.ms-excel',
      '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      '.ppt': 'application/vnd.ms-powerpoint',
      '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      '.txt': 'text/plain',
      '.csv': 'text/csv',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.mp4': 'video/mp4',
      '.mp3': 'audio/mpeg',
      '.zip': 'application/zip',
      '.rar': 'application/x-rar-compressed',
    };
    return types[ext.toLowerCase()] || 'application/octet-stream';
  }
}