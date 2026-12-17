import { Injectable } from '@nestjs/common';
import { FileStoragePort, StoredFileResult } from '../../application/ports/out/FileStoragePort';
import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import * as path from 'path';
import { configuration } from '../config/configuration';

@Injectable()
export class R2StorageAdapter implements FileStoragePort {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicUrl: string;
  private readonly logger = console;

  constructor() {
    const accountId = process.env.R2_ACCOUNT_ID;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
    this.bucket = process.env.R2_BUCKET_NAME || 'academic-portal-uploads';
    this.publicUrl = process.env.R2_PUBLIC_URL || `https://${this.bucket}.${accountId}.r2.cloudflarestorage.com`;

    if (!accountId || !accessKeyId || !secretAccessKey) {
      this.logger.warn('R2 credentials not configured. File uploads will fail in production.');
      // Create a dummy client for development
      this.client = new S3Client({ region: 'auto' });
      return;
    }

    this.client = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  public async saveFile(file: Express.Multer.File, subfolder: string = 'general'): Promise<StoredFileResult> {
    const ext = path.extname(file.originalname);
    const sanitizedBase = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_\u1200-\u137F-]/g, '_');
    const uniqueFileName = `${Date.now()}_${sanitizedBase}${ext}`;
    const key = `${subfolder}/${uniqueFileName}`;

    const contentType = file.mimetype || this.getContentType(ext);

    try {
      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: file.buffer,
        ContentType: contentType,
        Metadata: {
          originalName: file.originalname,
          uploadedAt: new Date().toISOString(),
        },
      });

      await this.client.send(command);

      // Return the relative path (key) for database storage
      // The actual public URL can be constructed using getPublicUrl() or getSignedUrl()
      return {
        filePath: key, // Store the R2 key in database
        fileName: file.originalname,
        fileSize: file.size,
        mimeType: file.mimetype,
      };
    } catch (error: any) {
      this.logger.error(`R2 upload error: ${error.message}`);
      throw new Error(`Failed to upload file to R2: ${error.message}`);
    }
  }

  public async deleteFile(filePath: string): Promise<void> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: filePath,
      });
      await this.client.send(command);
    } catch (error: any) {
      this.logger.error(`R2 delete error: ${error.message}`);
      // Don't throw - file might already be deleted
    }
  }

  public getAbsolutePath(filePath: string): string {
    // Return the public URL for the file
    // In production, use the R2 public URL or signed URL
    return `${this.publicUrl}/${filePath}`;
  }

  /**
   * Get a signed URL for private file access (valid for 1 hour by default)
   */
  public async getSignedUrl(filePath: string, expiresIn: number = 3600): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: filePath,
    });
    return getSignedUrl(this.client, command, { expiresIn });
  }

  /**
   * Get public URL (only works if bucket is public or using custom domain)
   */
  public getPublicUrl(filePath: string): string {
    return `${this.publicUrl}/${filePath}`;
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