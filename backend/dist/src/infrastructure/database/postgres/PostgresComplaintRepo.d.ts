import { ComplaintRepositoryPort } from '../../../application/ports/out/ComplaintRepositoryPort';
import { Complaint } from '../../../domain/entities/Complaint';
import { DatabaseService } from './DatabaseService';
export declare class PostgresComplaintRepo implements ComplaintRepositoryPort {
    private readonly db;
    constructor(db: DatabaseService);
    findById(id: string): Promise<Complaint | null>;
    findByStudentId(studentId: string): Promise<Complaint[]>;
    findAll(): Promise<Complaint[]>;
    save(complaint: Complaint): Promise<Complaint>;
    private mapRow;
}
