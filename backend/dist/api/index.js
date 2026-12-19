"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = handler;
exports.cronExamReminders = cronExamReminders;
const core_1 = require("@nestjs/core");
const app_module_1 = require("../src/presentation/app.module");
const configuration_1 = require("../src/infrastructure/config/configuration");
const DatabaseService_1 = require("../src/infrastructure/database/postgres/DatabaseService");
const seed_1 = require("../src/infrastructure/database/postgres/seed");
const common_1 = require("@nestjs/common");
const express = require("express");
let cachedApp = null;
async function createNestApp() {
    const logger = new common_1.Logger('AcademicPortalServerless');
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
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
            }
            else {
                callback(null, false);
            }
        },
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        credentials: true,
    });
    app.use(express.json({ limit: '10mb' }));
    app.use(express.urlencoded({ extended: true, limit: '10mb' }));
    if (process.env.NODE_ENV !== 'production') {
        const uploadDir = configuration_1.configuration.uploadDir;
        app.use('/uploads', express.static(uploadDir));
    }
    await app.init();
    const dbService = app.get(DatabaseService_1.DatabaseService);
    try {
        await (0, seed_1.runSeed)(dbService);
        logger.log('Database verification and seed ready.');
    }
    catch (err) {
        logger.warn(`Seed process note: ${err.message}`);
    }
    const expressApp = app.getHttpAdapter().getInstance();
    return expressApp;
}
async function handler(req, res) {
    try {
        if (!cachedApp) {
            cachedApp = await createNestApp();
        }
        return cachedApp(req, res);
    }
    catch (error) {
        console.error('Serverless function error:', error);
        return res.status(500).json({
            statusCode: 500,
            message: 'Internal server error',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
}
async function cronExamReminders(req, res) {
    try {
        const cronSecret = req.headers['x-vercel-cron-secret'] || req.query.secret;
        if (cronSecret !== process.env.CRON_SECRET) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        if (!cachedApp) {
            cachedApp = await createNestApp();
        }
        const { FcmNotificationService } = await Promise.resolve().then(() => require('../src/infrastructure/notifications/FcmNotificationService'));
        const fcmService = cachedApp.get(FcmNotificationService);
        const summary = await fcmService.checkAndSendUpcomingExamReminders();
        return res.status(200).json({
            success: true,
            timestamp: new Date().toISOString(),
            summary
        });
    }
    catch (error) {
        console.error('Cron job error:', error);
        return res.status(500).json({
            success: false,
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
}
//# sourceMappingURL=index.js.map