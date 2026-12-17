# Academic Portal - Vercel Backend Deployment Guide

This guide walks you through migrating the backend from Render to Vercel with **Vercel Blob** for file storage.

## Prerequisites

- Vercel account (free tier works)
- Supabase project (already configured)
- GitHub repository connected to Vercel

---

## Step 1: Enable Vercel Blob Storage

### 1.1 Enable Blob in Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your **backend project** (or create new one)
3. Go to **Storage** tab
4. Click **Create Database** → **Blob**
5. Click **Create** - this provisions Blob storage and auto-injects `BLOB_READ_WRITE_TOKEN`

**Free tier includes:**
- 1 GB storage
- 50 GB bandwidth/month
- No separate account needed!

---

## Step 2: Configure Supabase Database

### 2.1 Get Connection String

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **Settings** → **Database**
4. Scroll to **Connection pooling** (PgBouncer)
5. Copy the **Transaction Pooler** connection string
6. It looks like: `postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].pooler.supabase.com:6543/postgres?pgbouncer=true`

### 2.2 Set as `DATABASE_URL`

Use this connection string as the `DATABASE_URL` environment variable in Vercel.

---

## Step 3: Deploy Backend to Vercel

### 3.1 Connect Repository

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **Add New...** → **Project**
3. Import your GitHub repository
4. **Important**: Set **Root Directory** to `backend`
5. Click **Import**

### 3.2 Configure Build Settings

Vercel should auto-detect from `vercel.json`:
- **Framework Preset**: Node.js
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

### 3.3 Set Environment Variables

In Vercel Project Settings → **Environment Variables**, add:

| Variable | Value | Environment |
|----------|-------|-------------|
| `NODE_ENV` | `production` | Production |
| `DATABASE_URL` | Your Supabase Transaction Pooler URL | Production |
| `JWT_SECRET` | Strong random string (32+ chars) | Production |
| `CORS_ORIGIN` | `https://acadamic-portal.vercel.app` | Production |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Your Firebase Admin SDK JSON (single line) | Production |
| `CRON_SECRET` | Random string for cron authentication | Production |

**You already have these set** (from your screenshot): ✅
- `FIREBASE_SERVICE_ACCOUNT_JSON`
- `CRON_SECRET`
- `JWT_SECRET`

**Generate missing secrets:**
```bash
# JWT Secret (if not already set)
openssl rand -base64 48

# Cron Secret (if not already set)
openssl rand -base64 32
```

### 3.4 Deploy

1. Click **Deploy**
2. Wait for build to complete
3. Note your backend URL: `https://<project-name>.vercel.app`

---

## Step 4: Configure Frontend

### 4.1 Update Frontend Environment

1. Go to Vercel Dashboard → Frontend Project → Settings → Environment Variables
2. Update `VITE_API_URL` to your new backend URL:
   ```
   VITE_API_URL=https://your-backend-project.vercel.app
   ```
3. Redeploy frontend

### 4.2 Verify CORS

The backend is configured to accept requests from:
- `https://acadamic-portal.vercel.app` (your frontend)
- Any `https://acadamic-portal-*.vercel.app` (preview deployments)
- `localhost:5173` (local development)

---

## Step 5: Verify Cron Job

### 5.1 Check Cron Configuration

The `vercel.json` includes:
```json
"crons": [
  {
    "path": "/api/cron/exam-reminders",
    "schedule": "0 16 * * *"
  }
]
```

This runs **daily at 16:00 UTC = 7:00 PM EAT (Ethiopia time)**.

### 5.2 Verify in Vercel Dashboard

1. Go to Project → **Cron Jobs** tab
2. You should see `/api/cron/exam-reminders` scheduled
3. Check **Logs** after first run to verify it works

### 5.3 Manual Test

```bash
curl -X POST https://your-backend.vercel.app/api/cron/exam-reminders \
  -H "x-vercel-cron-secret: YOUR_CRON_SECRET"
```

---

## Step 6: Test File Uploads

### 6.1 Test via Frontend

1. Log in as teacher
2. Go to Materials → Upload
3. Upload a PDF/image
4. Verify it appears in Vercel Dashboard → Storage → Blob

### 6.2 Check Blob Dashboard

1. Go to Vercel → Your backend project → **Storage** → **Blob**
2. You should see folders: `general/`, `course-materials/`, etc.
3. Files are publicly accessible via their URLs

---

## Troubleshooting

### Build Fails: "Cannot find module '@vercel/blob'"

```bash
cd backend
npm install @vercel/blob
```

### Database Connection Fails

- Ensure you're using **Transaction Pooler** (port 6543), not direct connection (port 5432)
- Check `DATABASE_URL` includes `?pgbouncer=true`
- Verify SSL is enabled (`DB_SSL=true`)

### CORS Errors

- Check `CORS_ORIGIN` in Vercel env vars matches your frontend URL exactly
- No trailing slashes: `https://acadamic-portal.vercel.app` ✅

### File Uploads Fail

- Verify Blob is enabled in Vercel project (Storage tab)
- `BLOB_READ_WRITE_TOKEN` is auto-injected - no manual setup needed
- Check Vercel Function logs for upload errors

### Cron Job Not Running

- Verify `CRON_SECRET` is set in Vercel env vars
- Check Vercel Dashboard → Cron Jobs → Logs
- Cron only runs on **Production** deployments, not Preview

---

## Cost Estimation (Monthly)

| Service | Free Tier | Estimated Cost |
|---------|-----------|----------------|
| Vercel Functions | 100 GB-hours | $0 (well within limits) |
| Vercel Cron Jobs | Unlimited | $0 |
| Vercel Blob | 1 GB storage, 50 GB bandwidth | $0 (well within limits) |
| Supabase | 500 MB database, 1 GB transfer | $0 (well within limits) |
| **Total** | | **$0/month** |

---

## Rollback Plan

If issues arise:

1. **Frontend**: Revert `VITE_API_URL` to `https://acadamic-portal.onrender.com`
2. **Backend**: Keep Render service running for 1-2 weeks as backup
3. **Database**: No changes needed (Supabase unchanged)
4. **Files**: Files uploaded to Vercel Blob remain accessible

---

## Support Commands

```bash
# Local development (uses LocalFileStorageAdapter)
cd backend
npm run start:dev

# Build for production
npm run build

# Test serverless function locally (requires vercel CLI)
npx vercel dev

# View Vercel logs
npx vercel logs <deployment-url>
```

---

## Next Steps

After successful deployment:

1. Monitor Vercel Function logs for first 24 hours
2. Check Supabase connection pool usage
3. Verify FCM notifications still work
4. Set up Vercel Analytics for performance monitoring
5. Consider upgrading to Vercel Pro for better cold-start performance if needed

---

**Last Updated**: 2025-12-17
**Migration**: Render → Vercel + Vercel Blob + Supabase