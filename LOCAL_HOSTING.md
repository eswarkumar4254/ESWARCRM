# NITIN CRM – Local Hosting & Production Readiness

This document describes how to run the full CRM locally (landing page, admin, student app, backend) and how to prepare for AWS deployment.

---

## Architecture

| Component | Purpose | Default URL (local) |
|----------|---------|---------------------|
| **Landing page** | Public university website; registration form creates **leads** in CRM | http://localhost:5176 |
| **Admin app** | CRM for staff: leads, applications, payments, uploads | http://localhost:5174 |
| **Student app** | Students complete application, pay fees, dashboard | http://localhost:5175 |
| **Backend API** | FastAPI + PostgreSQL; leads, payments, applications | http://localhost:8000 |

**Flow:** Visitor fills the **landing page** form → POST `/post_oLead` → lead appears in **Admin** (Leads). Student can then open **Student app** and continue (register with same phone, complete application, pay).

---

## Prerequisites

- **Node.js** 18+ and **npm**
- **Python** 3.10+
- **PostgreSQL** running (default: `postgresql://postgres:postgres@localhost:5432/nitin_crm`)

Create the DB if needed:

```sql
CREATE DATABASE nitin_crm;
```

---

## 1. One-time setup

From the **NITIN CRM** root folder (where this file lives):

```bash
# Install root tool (concurrently)
npm install

# Install dependencies for all frontends and ensure backend deps
npm run install:all
```

Backend Python dependencies (from `vignanCRM-main/vignanCRM-main`):

```bash
cd vignanCRM-main/vignanCRM-main
pip install -r requirements.txt
```

---

## 2. Environment variables

### Backend (`vignanCRM-main/vignanCRM-main`)

Optional; defaults work for local use.

- `DATABASE_URL` – PostgreSQL URL (default: `postgresql+asyncpg://postgres:postgres@localhost:5432/nitin_crm`)
- `CORS_ORIGINS` – Comma-separated frontend origins (default includes 5173–5176 and 127.0.0.1)
- `API_HOST`, `API_PORT` – Server bind (default: `0.0.0.0:8000`)

### Landing page (`vignan_LandingPage/vignan_LandingPage/vignan-admissions-landing`)

Copy `.env.example` to `.env` and adjust if needed:

- `VITE_API_URL` – Backend URL (default: `http://localhost:8000`)
- `VITE_STUDENT_APP_URL` – Student app URL for “Continue to Application” (default: `http://localhost:5175`)

### Admin app

- `VITE_API_URL` – Backend URL (default: `http://localhost:8000`)

### Student app

- `VITE_API_URL` – Backend URL (default: `http://localhost:8000`)

---

## 3. Run everything locally (single command)

From **NITIN CRM** root:

```bash
npm run dev
```

This starts:

- Backend at http://localhost:8000  
- Landing at http://localhost:5176  
- Admin at http://localhost:5174  
- Student at http://localhost:5175  

Use **Landing** to register (creates lead in CRM), **Admin** to see leads/applications, **Student** to complete application and pay.

---

## 4. Run apps individually

From **NITIN CRM** root:

```bash
npm run dev:backend   # API only
npm run dev:landing   # Landing only
npm run dev:admin     # Admin only
npm run dev:student   # Student only
```

Or run from each app’s directory with its own `npm run dev` (ports are set in each app’s Vite config).

---

## 5. Production build (for local testing or deployment)

### Backend

```bash
cd vignanCRM-main/vignanCRM-main
# Set DATABASE_URL and CORS_ORIGINS for production
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### Frontends

Build each app, then serve the `dist` folder with any static server (e.g. nginx, or `npx serve`):

```bash
# Landing
cd vignan_LandingPage/vignan_LandingPage/vignan-admissions-landing
npm run build
# Serve dist/ (e.g. npx serve -s dist -p 5176)

# Admin
cd vignanCRM-main/vignanCRM-main/frontend/admin-app
npm run build
# Serve dist/

# Student
cd vignanCRM-main/vignanCRM-main/frontend/student-app
npm run build
# Serve dist/
```

Set `VITE_API_URL` and (for landing) `VITE_STUDENT_APP_URL` to your production URLs **before** building.

---

## 6. AWS deployment (high level)

1. **Backend**  
   - Run FastAPI on EC2/ECS/Lambda (e.g. Gunicorn/Uvicorn behind a reverse proxy).  
   - Use RDS (or similar) for PostgreSQL; set `DATABASE_URL`.  
   - Set `CORS_ORIGINS` to your frontend domains (e.g. `https://your-domain.com`).

2. **Frontends**  
   - Build each app with production `VITE_*` env vars.  
   - Deploy `dist/` to S3 + CloudFront, or to EC2/Amplify with nginx serving the built files.

3. **Landing**  
   - Point your university website domain to the landing deployment.  
   - Set `VITE_API_URL` to your API URL and `VITE_STUDENT_APP_URL` to the student app URL.

4. **Routing (optional)**  
   - Use one CloudFront/ALB with path or subdomain routing (e.g. `/` → landing, `/admin` → admin, `/apply` → student) and build each app with the correct `base` in Vite if needed.

---

## 7. API endpoints used by the landing page

- **POST** `/post_oLead` – Create a single lead (online registration).  
  Body: `{ studentName, pNumber, email, program, specialization, campus }`  
  → Lead appears in Admin **Leads** with `leadType: "Online"`.

---

## 8. Port summary

| App     | Dev port | Purpose                    |
|---------|----------|----------------------------|
| Backend | 8000     | API                        |
| Landing | 5176     | Public registration (leads)|
| Admin   | 5174     | CRM dashboard              |
| Student | 5175     | Application & payments     |

These are configured in each app’s Vite config or backend so that running `npm run dev` from root avoids port conflicts.
