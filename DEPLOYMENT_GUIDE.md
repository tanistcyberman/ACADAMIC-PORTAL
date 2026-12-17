# Academic Portal - Vercel Backend Deployment Guide

This guide walks you through migrating the backend from Render to Vercel with Cloudflare R2 for file storage.

## Prerequisites

- Vercel account (free tier works)
- Cloudflare account (free tier includes 10GB R2 storage)
- Supabase project (already configured)
- GitHub repository connected to Vercel

---

## Step 1: Create Cloudflare R2 Bucket

### 1.1 Create R2 Bucket

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Navigate to **R2 Object Storage** (or visit `https://dash.cloudflare.com/?to=/:account/r2`)
3. Click **Create bucket**
4. Bucket name: `academic-portal-uploads` (or your preferred name)
5. Click **Create bucket**

### 1.2 Create API Token for R2

1. Go to **My Profile** → **API Tokens** (or `https://dash.cloudflare.com/profile/api-tokens`)
2. Click **Create Token**
3. Use **Custom token** template
4. Configure permissions:
   - **Account** → **R2** → **Read/Write** (or **Edit** for full access)
   - **Account Resources** → **Include** → **All accounts** (or specific account)
5. Click **Continue to summary** → **Create Token**
6. **Copy the token immediately** - you won't see it again!

### 1.3 Get Account ID

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Select your account (top-right dropdown)
3. Account ID is shown in the right sidebar under **Account details**
4. Copy it

### 1.4 Summary of R2 Credentials

| Variable | Value |
|----------|-------|
| `R2_ACCOUNT_ID` | Your Cloudflare Account ID |
| `R2_ACCESS_KEY_ID` | Access Key ID from API Token |
| `R2_SECRET_ACCESS_KEY` | Secret Access Key from API Token |
| `R2_BUCKET_NAME` | `academic-portal-uploads` |
| `R2_PUBLIC_URL` | `https://<bucket-name>.<account-id>.r2.cloudflarestorage.com` (optional, for public access) |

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
| `R2_ACCOUNT_ID` | Your Cloudflare Account ID | Production |
| `R2_ACCESS_KEY_ID` | Your R2 Access Key ID | Production |
| `R2_SECRET_ACCESS_KEY` | Your R2 Secret Access Key | Production |
| `R2_BUCKET_NAME` | `academic-portal-uploads` | Production |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Your Firebase Admin SDK JSON (single line) | Production |
| `CRON_SECRET` | Random string for cron authentication | Production |

**Generate strong secrets:**
```bash
# JWT Secret (32+ chars)
openssl rand -base64 48

# Cron Secret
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
4. Verify it appears in Cloudflare R2 Dashboard

### 6.2 Check R2 Dashboard

1. Go to Cloudflare → R2 → your bucket
2. You should see folders: `general/`, `materials/`, etc.
3. Files are stored with keys like `materials/1234567890_filename.pdf`

---

## Troubleshooting

### Build Fails: "Cannot find module '@aws-sdk/client-s3'"

```bash
cd backend
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
```

### Database Connection Fails

- Ensure you're using **Transaction Pooler** (port 6543), not direct connection (port 5432)
- Check `DATABASE_URL` includes `?pgbouncer=true`
- Verify SSL is enabled (`DB_SSL=true`)

### CORS Errors

- Check `CORS_ORIGIN` in Vercel env vars matches your frontend URL exactly
- No trailing slashes: `https://acadamic-portal.vercel.app` ✅

### File Uploads Fail

- Verify R2 credentials in Vercel env vars
- Check bucket name matches `R2_BUCKET_NAME`
- Ensure API token has R2 Read/Write permissions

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
| Cloudflare R2 | 10 GB storage, 1M Class A ops | $0 (well within limits) |
| Supabase | 500 MB database, 1 GB transfer | $0 (well within limits) |
| **Total** | | **$0/month** |

---

## Rollback Plan

If issues arise:

1. **Frontend**: Revert `VITE_API_URL` to `https://acadamic-portal.onrender.com`
2. **Backend**: Keep Render service running for 1-2 weeks as backup
3. **Database**: No changes needed (Supabase unchanged)
4. **Files**: Files uploaded to R2 remain accessible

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
**Migration**: Render → Vercel + Cloudflare R2 + Supabase