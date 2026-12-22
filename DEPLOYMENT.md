# Deployment Guide — PublicVoice NewIndia (Railway)

This project is pre-configured for **Railway** using [`railway.json`](./railway.json), [`Dockerfile`](./Dockerfile), [`frontend/railway.json`](./frontend/railway.json), and [`frontend/Dockerfile`](./frontend/Dockerfile).

> [!IMPORTANT]
> **Before going live:**
> 1. Generate a strong random `APP_JWT_SECRET` (64+ hex characters, e.g. `openssl rand -hex 32`).
> 2. Never commit `.env` files to Git.
> 3. Optionally set `APP_SEED_ENABLED=false` if you don't want demo accounts (`password123`) seeded in production.

---

## Option 1: Deploy Full Stack on Railway (Recommended)

You will create **1 Railway Project** containing **3 Services**: `Postgres`, `backend`, and `frontend`.

### Step 1: Create Project & Add PostgreSQL
1. Push your latest code to GitHub.
2. Go to [Railway](https://railway.app) → **New Project** → **Deploy from GitHub repo** → choose `PublicVoiceNewIndia`.
3. Click **+ New** → **Database** → **Add PostgreSQL**.

### Step 2: Configure the Backend Service
1. Click your GitHub repo service (rename it to `backend`).
2. Under **Settings**:
   - **Root Directory:** `/` (leave empty / root)
   - Railway automatically detects [`railway.json`](./railway.json) and [`Dockerfile`](./Dockerfile), with healthcheck `/api/auth/ping`.
3. Under **Variables**, add these exact keys:
   ```env
   SPRING_PROFILES_ACTIVE=prod
   PGHOST=${{Postgres.PGHOST}}
   PGPORT=${{Postgres.PGPORT}}
   PGDATABASE=${{Postgres.PGDATABASE}}
   PGUSER=${{Postgres.PGUSER}}
   PGPASSWORD=${{Postgres.PGPASSWORD}}
   APP_JWT_SECRET=your_64_plus_char_random_hex_secret
   CORS_ALLOWED_ORIGINS=https://*.up.railway.app,http://localhost:5173
   APP_SEED_ENABLED=true
   APP_SLA_ADOPTION_DAYS=15
   APP_UPLOAD_DIR=/app/uploads
   ```
   *(Spring Boot automatically builds `jdbc:postgresql://${PGHOST}:${PGPORT}/${PGDATABASE}` — no manual URL scheme conversion needed!)*
4. *(Recommended for photo uploads)* Under **Volumes** → **Add Volume** → mount path: **`/app/uploads`**.
5. Under **Settings** → **Networking** → click **Generate Domain**. Copy the URL (e.g. `https://backend-production-xxxx.up.railway.app`).

### Step 3: Configure the Frontend Service
1. Inside the same Railway project, click **+ New** → **GitHub Repo** → select `PublicVoiceNewIndia` again (rename it to `frontend`).
2. Under **Settings**:
   - **Root Directory:** **`frontend`**
   - Railway automatically detects [`frontend/railway.json`](./frontend/railway.json) and [`frontend/Dockerfile`](./frontend/Dockerfile).
3. Under **Variables**, add:
   ```env
   VITE_API_BASE_URL=https://backend-production-xxxx.up.railway.app
   ```
   *(Replace with your backend's generated domain, **no trailing slash**! Note: `VITE_API_BASE_URL` is read at Docker build time by Vite.)*
4. Under **Settings** → **Networking** → click **Generate Domain**.
5. Open your frontend domain — the Day/Night metallic chrome UI, live SSE stream, GPS/alias location search, community adoption hub, and 5-year analytics dashboard will be live!

*(If you change `VITE_API_BASE_URL` later, trigger **Redeploy** on the frontend service so Vite rebuilds the bundle with the new URL.)*

---

## Option 2: Railway Backend + Vercel Frontend

1. Follow Steps 1 & 2 above to deploy **Postgres** + **Backend** on Railway.
2. In Vercel, import `PublicVoiceNewIndia` with **Root Directory** set to `frontend`.
3. Set `VITE_API_BASE_URL=https://your-backend.up.railway.app` in Vercel Environment Variables.
4. Add your Vercel domain to `CORS_ALLOWED_ORIGINS` on Railway backend (e.g. `https://*.vercel.app,https://*.up.railway.app`).

---

## Option 3: Local Docker Compose

```bash
cp .env.example .env
# Edit .env with strong POSTGRES_PASSWORD and APP_JWT_SECRET
docker compose up --build -d
```

- **Frontend (Nginx + unbuffered SSE proxy):** `http://localhost`
- **Backend API:** `http://localhost:8081`
- **Health Check:** `http://localhost:8081/api/auth/ping`

---

## Environment Variables Reference

| Variable | Service | Purpose |
| :--- | :---: | :--- |
| `PORT` | Both | Injected automatically by Railway |
| `SPRING_PROFILES_ACTIVE` | Backend | Set `prod` in production |
| `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` | Backend | Railway Postgres references (`${{Postgres.*}}`) |
| `SPRING_DATASOURCE_URL` | Backend | Optional direct JDBC URL override |
| `APP_JWT_SECRET` | Backend | 64+ char secret key for signing JWTs |
| `CORS_ALLOWED_ORIGINS` | Backend | Comma-separated allowed origins/patterns |
| `APP_SEED_ENABLED` | Backend | `true` / `false` toggle for demo data seeding |
| `APP_SLA_ADOPTION_DAYS` | Backend | Days open before community adoption (default `15`) |
| `APP_UPLOAD_DIR` | Backend | Photo upload directory (mount Railway Volume at `/app/uploads`) |
| `VITE_API_BASE_URL` | Frontend | Backend public URL (no trailing slash) |
| `BACKEND_URL` | Frontend | Only for Docker Compose Nginx proxy (`http://backend:8081`) |
