import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configuration } from '../infrastructure/config/configuration';
import { DatabaseService } from '../infrastructure/database/postgres/DatabaseService';
import { runSeed } from '../infrastructure/database/postgres/seed';
import { Logger } from '@nestjs/common';
import * as express from 'express';
import * as path from 'path';

export async function bootstrap() {
  const logger = new Logger('AcademicPortalServer');
  const app = await NestFactory.create(AppModule);

  // Enable CORS for frontend PWA (production Vercel + local dev)
  const allowedOrigins = [
    'https://acadamic-portal.vercel.app',
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    ...(process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map(o => o.trim()) : [])
  ];
  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || /^https:\/\/acadamic-portal[a-zA-Z0-9-]*\.vercel\.app$/.test(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Serve uploaded materials statically with download headers
  const uploadDir = configuration.uploadDir;
  app.use('/uploads', express.static(uploadDir));

  // Initialize Nest lifecycle hooks (connects DatabaseService & verifies schema) before seeding
  await app.init();

  // Run seed check
  const dbService = app.get(DatabaseService);
  try {
    await runSeed(dbService);
    logger.log('Database verification and seed ready.');
  } catch (err: any) {
    logger.warn(`Seed process note: ${err.message}`);
  }

  const port = configuration.port;
  await app.listen(port);
  logger.log(`================================================================`);
  logger.log(`Academic Portal Backend running on http://localhost:${port}`);
  logger.log(`Continuous Education Monitoring Dept (Hexagonal Architecture)`);
  logger.log(`UTF-8 Database & Localization Enabled (am-ET Default)`);
  logger.log(`================================================================`);
}

if (require.main === module) {
  bootstrap();
}
