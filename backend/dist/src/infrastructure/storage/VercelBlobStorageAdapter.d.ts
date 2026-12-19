import { FileStoragePort, StoredFileResult } from '../../application/ports/out/FileStoragePort';
export declare class VercelBlobStorageAdapter implements FileStoragePort {
    private readonly logger;
    constructor();
    saveFile(file: Express.Multer.File, subfolder?: string): Promise<StoredFileResult>;
    deleteFile(filePath: string): Promise<void>;
    getAbsolutePath(filePath: string): string;
    private getContentType;
}
