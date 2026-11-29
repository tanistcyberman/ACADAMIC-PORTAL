import { Complaint } from '../../../domain/entities/Complaint';
export interface ComplaintRepositoryPort {
    findById(id: string): Promise<Complaint | null>;
    findByStudentId(studentId: string): Promise<Complaint[]>;
    findAll(): Promise<Complaint[]>;
    save(complaint: Complaint): Promise<Complaint>;
}
