"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.R2StorageAdapter = void 0;
const common_1 = require("@nestjs/common");
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
const path = require("path");
let R2StorageAdapter = class R2StorageAdapter {
    constructor() {
        this.logger = console;
        const accountId = process.env.R2_ACCOUNT_ID;
        const accessKeyId = process.env.R2_ACCESS_KEY_ID;
        const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
        this.bucket = process.env.R2_BUCKET_NAME || 'academic-portal-uploads';
        this.publicUrl = process.env.R2_PUBLIC_URL || `https://${this.bucket}.${accountId}.r2.cloudflarestorage.com`;
        if (!accountId || !accessKeyId || !secretAccessKey) {
            this.logger.warn('R2 credentials not configured. File uploads will fail in production.');
            this.client = new client_s3_1.S3Client({ region: 'auto' });
            return;
        }
        this.client = new client_s3_1.S3Client({
            region: 'auto',
            endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
            credentials: {
                accessKeyId,
                secretAccessKey,
            },
        });
    }
    async saveFile(file, subfolder = 'general') {
        const ext = path.extname(file.originalname);
        const sanitizedBase = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_\u1200-\u137F-]/g, '_');
        const uniqueFileName = `${Date.now()}_${sanitizedBase}${ext}`;
        const key = `${subfolder}/${uniqueFileName}`;
        const contentType = file.mimetype || this.getContentType(ext);
        try {
            const command = new client_s3_1.PutObjectCommand({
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
            return {
                filePath: key,
                fileName: file.originalname,
                fileSize: file.size,
                mimeType: file.mimetype,
            };
        }
        catch (error) {
            this.logger.error(`R2 upload error: ${error.message}`);
            throw new Error(`Failed to upload file to R2: ${error.message}`);
        }
    }
    async deleteFile(filePath) {
        try {
            const command = new client_s3_1.DeleteObjectCommand({
                Bucket: this.bucket,
                Key: filePath,
            });
            await this.client.send(command);
        }
        catch (error) {
            this.logger.error(`R2 delete error: ${error.message}`);
        }
    }
    getAbsolutePath(filePath) {
        return `${this.publicUrl}/${filePath}`;
    }
    async getSignedUrl(filePath, expiresIn = 3600) {
        const command = new client_s3_1.GetObjectCommand({
            Bucket: this.bucket,
            Key: filePath,
        });
        return (0, s3_request_presigner_1.getSignedUrl)(this.client, command, { expiresIn });
    }
    getPublicUrl(filePath) {
        return `${this.publicUrl}/${filePath}`;
    }
    getContentType(ext) {
        const types = {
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
};
exports.R2StorageAdapter = R2StorageAdapter;
exports.R2StorageAdapter = R2StorageAdapter = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], R2StorageAdapter);
//# sourceMappingURL=R2StorageAdapter.js.map