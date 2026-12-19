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
exports.VercelBlobStorageAdapter = void 0;
const common_1 = require("@nestjs/common");
const blob_1 = require("@vercel/blob");
const path = require("path");
let VercelBlobStorageAdapter = class VercelBlobStorageAdapter {
    constructor() {
        this.logger = console;
        if (!process.env.BLOB_READ_WRITE_TOKEN && process.env.NODE_ENV === 'production') {
            this.logger.warn('BLOB_READ_WRITE_TOKEN not set. File uploads will fail in production.');
        }
    }
    async saveFile(file, subfolder = 'general') {
        const ext = path.extname(file.originalname);
        const sanitizedBase = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_\u1200-\u137F-]/g, '_');
        const uniqueFileName = `${Date.now()}_${sanitizedBase}${ext}`;
        const pathname = `${subfolder}/${uniqueFileName}`;
        try {
            const blob = await (0, blob_1.put)(pathname, file.buffer, {
                access: 'public',
                contentType: file.mimetype || this.getContentType(ext),
                addRandomSuffix: false,
            });
            this.logger.log(`File uploaded to Vercel Blob: ${blob.url}`);
            return {
                filePath: blob.url,
                fileName: file.originalname,
                fileSize: file.size,
                mimeType: file.mimetype,
            };
        }
        catch (error) {
            this.logger.error(`Vercel Blob upload error: ${error.message}`);
            throw new Error(`Failed to upload file to Vercel Blob: ${error.message}`);
        }
    }
    async deleteFile(filePath) {
        try {
            await (0, blob_1.del)(filePath);
            this.logger.log(`File deleted from Vercel Blob: ${filePath}`);
        }
        catch (error) {
            this.logger.error(`Vercel Blob delete error: ${error.message}`);
        }
    }
    getAbsolutePath(filePath) {
        return filePath;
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
exports.VercelBlobStorageAdapter = VercelBlobStorageAdapter;
exports.VercelBlobStorageAdapter = VercelBlobStorageAdapter = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], VercelBlobStorageAdapter);
//# sourceMappingURL=VercelBlobStorageAdapter.js.map