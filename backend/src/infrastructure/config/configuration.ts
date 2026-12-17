import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });
dotenv.config(); // fallback to current dir .env

// Parse Supabase connection string if provided
// Format: postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].pooler.supabase.com:6543/postgres?pgbouncer=true
function parseDatabaseUrl(url: string | undefined) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return {
      host: parsed.hostname,
      port: parseInt(parsed.port || '5432', 10),
      user: parsed.username,
      password: parsed.password,
      name: parsed.pathname.slice(1), // remove leading /
      ssl: parsed.searchParams.get('pgbouncer') === 'true' || parsed.searchParams.get('sslmode') === 'require',
    };
  } catch {
    return null;
  }
}

const dbFromUrl = parseDatabaseUrl(process.env.DATABASE_URL);

export const configuration = {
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