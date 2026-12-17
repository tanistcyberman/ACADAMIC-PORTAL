import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/presentation/app.module';
import { configuration } from '../src/infrastructure/config/configuration';
import { DatabaseService } from '../src/infrastructure/database/postgres/DatabaseService';
import { runSeed } from '../src/infrastructure/database/postgres/seed';
import { Logger } from '@nestjs/common';
import * as express from 'express';
import { Request, Response } from 'express';

// Global app instance for serverless reuse
let cachedApp: any = null;

async function createNestApp() {
  const logger = new Logger('AcademicPortalServerless');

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

  // Handle file uploads - use express.json and express.urlencoded for Vercel
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Serve uploaded materials statically with download headers (for local dev)
  // In production on Vercel, files are served from R2 via signed URLs
  if (process.env.NODE_ENV !== 'production') {
    const uploadDir = configuration.uploadDir;
    app.use('/uploads', express.static(uploadDir));
  }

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

  const expressApp = app.getHttpAdapter().getInstance();
  return expressApp;
}

export default async function handler(req: Request, res: Response) {
  try {
    if (!cachedApp) {
      cachedApp = await createNestApp();
    }
    return cachedApp(req, res);
  } catch (error: any) {
    console.error('Serverless function error:', error);
    return res.status(500).json({
      statusCode: 500,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

// Cron job endpoint for exam reminders
export async function cronExamReminders(req: Request, res: Response) {
  try {
    // Verify cron secret to prevent unauthorized calls
    const cronSecret = req.headers['x-vercel-cron-secret'] || req.query.secret;
    if (cronSecret !== process.env.CRON_SECRET) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!cachedApp) {
      cachedApp = await createNestApp();
    }

    // Get the FcmNotificationService from the NestJS app
    const { FcmNotificationService } = await import('../src/infrastructure/notifications/FcmNotificationService');
    const fcmService = cachedApp.get(FcmNotificationService);

    const summary = await fcmService.checkAndSendUpcomingExamReminders();

    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      summary
    });
  } catch (error: any) {
    console.error('Cron job error:', error);
    return res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}