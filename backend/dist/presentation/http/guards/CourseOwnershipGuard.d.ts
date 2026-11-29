import { CanActivate, ExecutionContext } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/postgres/DatabaseService';
export declare class CourseOwnershipGuard implements CanActivate {
    private readonly db;
    constructor(db: DatabaseService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
