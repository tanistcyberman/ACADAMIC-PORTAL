"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.configuration = void 0;
const dotenv = require("dotenv");
const path = require("path");
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });
dotenv.config();
function parseDatabaseUrl(url) {
    if (!url)
        return null;
    try {
        const parsed = new URL(url);
        return {
            host: parsed.hostname,
            port: parseInt(parsed.port || '5432', 10),
            user: parsed.username,
            password: parsed.password,
            name: parsed.pathname.slice(1),
            ssl: parsed.searchParams.get('pgbouncer') === 'true' || parsed.searchParams.get('sslmode') === 'require',
        };
    }
    catch {
        return null;
    }
}
const dbFromUrl = parseDatabaseUrl(process.env.DATABASE_URL);
exports.configuration = {
    port: parseInt(process.env.PORT || '3001', 10),
    jwtSecret: process.env.JWT_SECRET || 'academic_portal_secret_key_2026_ethiopia_hahucloud',
    uploadDir: process.env.UPLOAD_DIR || path.resolve(process.cwd(), 'uploads'),
    database: {
        host: dbFromUrl?.host || process.env.DB_HOST || 'localhost',
        port: dbFromUrl?.port || parseInt(process.env.DB_PORT || '5432', 10),
        user: dbFromUrl?.user || process.env.DB_USER || 'postgres',
        password: dbFromUrl?.password || process.env.DB_PASSWORD || 'postgres',
        name: dbFromUrl?.name || process.env.DB_NAME || 'academic_portal',
        ssl: dbFromUrl?.ssl ?? (process.env.DB_SSL === 'true'),
    }
};
//# sourceMappingURL=configuration.js.map