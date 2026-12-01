import { OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { QueryResult } from 'pg';
export declare class DatabaseService implements OnModuleInit, OnModuleDestroy {
    private readonly logger;
    private pool;
    private isConnected;
    onModuleInit(): Promise<void>;
    onModuleDestroy(): Promise<void>;
    getIsConnected(): boolean;
    initializeDatabase(): Promise<void>;
    query(text: string, params?: any[]): Promise<QueryResult<any>>;
}
