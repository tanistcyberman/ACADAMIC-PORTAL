import { FileStoragePort, StoredFileResult } from '../../application/ports/out/FileStoragePort';
export declare class R2StorageAdapter implements FileStoragePort {
    private readonly client;
    private readonly bucket;
    private readonly publicUrl;
    private readonly logger;
    constructor();
    saveFile(file: Express.Multer.File, subfolder?: string): Promise<StoredFileResult>;
    deleteFile(filePath: string): Promise<void>;
    getAbsolutePath(filePath: string): string;
    getSignedUrl(filePath: string, expiresIn?: number): Promise<string>;
    getPublicUrl(filePath: string): string;
    private getContentType;
}
