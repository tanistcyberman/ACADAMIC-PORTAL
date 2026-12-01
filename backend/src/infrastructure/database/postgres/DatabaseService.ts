import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { Pool, QueryResult } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import { configuration } from '../../config/configuration';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private pool: Pool | null = null;
  private isConnected = false;

  async onModuleInit() {
    await this.initializeDatabase();
  }

  async onModuleDestroy() {
    if (this.pool) {
      await this.pool.end();
    }
  }

  public getIsConnected(): boolean {
    return this.isConnected;
  }

  public async initializeDatabase() {
    try {
      this.pool = new Pool({
        host: configuration.database.host,
        port: configuration.database.port,
        user: configuration.database.user,
        password: configuration.database.password,
        database: configuration.database.name,
        ssl: configuration.database.ssl ? { rejectUnauthorized: false } : false,
        client_encoding: 'UTF8',
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 5000
      });

      const client = await this.pool.connect();
      await client.query("SET client_encoding = 'UTF8';");
      this.isConnected = true;
      this.logger.log(`Successfully connected to PostgreSQL at ${configuration.database.host}:${configuration.database.port}/${configuration.database.name} with UTF-8 encoding`);

      const distSchemaPath = path.resolve(__dirname, 'schema.sql');
      const srcSchemaPath = path.resolve(process.cwd(), 'src/infrastructure/database/postgres/schema.sql');
      const schemaPath = fs.existsSync(distSchemaPath) ? distSchemaPath : srcSchemaPath;
      if (fs.existsSync(schemaPath)) {
        const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
        await client.query(schemaSql);
        this.logger.log('PostgreSQL schema tables verified and ready.');
      }
      client.release();
    } catch (err: any) {
      this.isConnected = false;
      this.logger.error(`PostgreSQL initialization failed: ${err.message}`);
      throw err;
    }
  }

  public async query(text: string, params?: any[]): Promise<QueryResult<any>> {
    if (!this.isConnected || !this.pool) {
      throw new Error('PostgreSQL database is not connected. Cannot execute query.');
    }
    try {
      return await this.pool.query(text, params);
    } catch (err: any) {
      this.logger.error(`PostgreSQL query error: ${err.message}`);
      throw err;
    }
  }
}
