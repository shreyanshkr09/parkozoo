# Deploying GateFlow Bokaro on Vercel + Supabase

Follow these 4 quick steps to publish **GateFlow Bokaro** with a real PostgreSQL backend on **Supabase** and a global frontend + serverless API on **Vercel**.

---

## Step 1: Create Your Free Supabase Database
1. Go to [supabase.com](https://supabase.com) → **New Project** (e.g., `gateflow-bokaro`).
2. Open **SQL Editor** → paste the contents of [`supabase/schema.sql`](./supabase/schema.sql) → click **Run**.
3. Go to **Project Settings → API** and copy:
   - **Project URL** (`SUPABASE_URL`)
   - **service_role** secret key (`SUPABASE_SERVICE_ROLE_KEY`) *(never commit this to GitHub!)*

---

## Step 2: Push Your Repo to GitHub
```powershell
git remote add origin https://github.com/<YOUR_USERNAME>/gateflow-olake.git
git branch -M main
git push -u origin main
```

---

## Step 3: Deploy on Vercel
1. Go to [vercel.com/new](https://vercel.com/new) and import your `gateflow-olake` repository.
2. Vercel auto-detects [`vercel.json`](./vercel.json):
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **API Routes:** `/api/*` automatically routes to [`api/index.ts`](./api/index.ts) (Express 5 serverless handler)
3. Under **Environment Variables**, add:
   - `SUPABASE_URL` = your Supabase Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` = your Supabase `service_role` key
4. Click **Deploy**.

---

## Step 4: Verify Live Deployment
Once deployed, open:
- `https://<your-app>.vercel.app/` — Main Bokaro parks & zoo experience
- `https://<your-app>.vercel.app/api/health` — Should return `ok: true`
- `https://<your-app>.vercel.app/api/connectors` — Should show `supabase.reachable: true`!
- `https://<your-app>.vercel.app/api/pipeline/export/ticket_bookings?format=parquet` — Downloads a real binary `.parquet` file right from serverless memory!

> **Note:** On Vercel, local filesystem writes safely fall back to `/tmp` while cloud persistence syncs automatically to your Supabase PostgreSQL tables (`bookings`, `gate_scans`, `s3_batch_files`, `iceberg_snapshots`, `lakehouse_state`).
