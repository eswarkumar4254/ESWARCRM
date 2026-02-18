# NITIN CRM – Full Workflow & Testing Guide

This document explains how the entire application works, how data and routing connect, and how to test everything live without errors.

---

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           PUBLIC (University Website)                             │
│  Landing Page (port 5176)  →  Register form  →  POST /post_oLead  →  Backend     │
│  "Continue to Application" link  →  Student App (port 5175) /register           │
└─────────────────────────────────────────────────────────────────────────────────┘
                                          │
                                          ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│  Backend API (port 8000)  –  FastAPI + PostgreSQL                                │
│  Stores: Leads, Payments, PaymentApplications, StepCache, etc.                  │
└─────────────────────────────────────────────────────────────────────────────────┘
        │                                    │
        ▼                                    ▼
┌───────────────────────┐          ┌───────────────────────┐
│  Admin App (5174)      │          │  Student App (5175)   │
│  Login → Dashboard,    │          │  /register → lead     │
│  Leads, Applications,  │          │  → /application →    │
│  Payments, Uploads    │          │  /payment → /payment- │
│  (CRM staff only)     │          │  process → /dashboard│
└───────────────────────┘          └───────────────────────┘
```

---

## 1.1 Project Working Flow (How All Layers Work Together)

The application has **four main layers** that work in sequence: **Landing Page → Frontend (Student / Admin) → Backend API → Database**.

1. **Landing page** (port 5176)  
   - Single-page marketing site. User fills the Hero **Register** form (name, email, phone, campus, program, specialization).  
   - On submit, the **frontend** (landing) sends `POST /post_oLead` to the **backend** (`VITE_API_URL`, usually `http://localhost:8000`).  
   - The **backend** validates the payload and **inserts a row into the `leads` table** in PostgreSQL.  
   - The landing page then shows a success message and a link to the **Student app** (`VITE_STUDENT_APP_URL/register`).  
   - So: **Landing (UI) → Backend (API) → Database (leads)**. No data is kept only in the browser; the lead exists in the DB and can be seen in the Admin app.

2. **Student app** (port 5175)  
   - **Frontend**: React app with routes `/register`, `/login`, `/payment`, `/payment-process`, `/application`, `/dashboard`. RouteGuard ensures the user completes registration → login → payment before application, and application before dashboard.  
   - Every important action (create lead, send/verify OTP, check payment, save steps, submit application) is done by the frontend calling the **backend** (`VITE_API_URL`).  
   - The **backend** reads from or writes to the **database** (leads, otp_store, step_cache, payment_applications, personal_info, personal_address, secondary_education, inter_diploma, exam_schedule).  
   - So: **Student frontend (UI + routing) → Backend (API) → Database**. All persistent data is in PostgreSQL; the frontend only holds session/UI state (e.g. StepContext in localStorage).

3. **Admin app** (port 5174)  
   - **Frontend**: React app for staff (dashboard, leads, applications, payments, uploads).  
   - All lists and details come from the **backend** (`GET /get_leads`, `GET /getlead/{id}`, `GET /api/admin/applications`, `GET /payments_all`, `GET /api/admin/stats`, etc.).  
   - The **backend** runs SQL (via SQLAlchemy) against the **database** and returns JSON.  
   - So: **Admin frontend (UI) → Backend (API) → Database**. No business data is stored only in the admin frontend.

4. **Backend** (port 8000)  
   - FastAPI app. It **does not** render HTML; it exposes REST endpoints and uses **PostgreSQL** (via `DATABASE_URL`) for all persistence.  
   - CORS is configured so that the landing page (5176), student app (5175), and admin app (5174) can call the API from the browser.

5. **Database** (PostgreSQL)  
   - Single source of truth. Tables: `leads`, `otp_store`, `step_cache`, `payment_applications`, `payments_all`, `personal_info`, `personal_address`, `secondary_education`, `inter_diploma`, `exam_schedule`, `coupons`, `education_documents`.  
   - Data is **written** by the backend when it receives POST/updates from the frontends; data is **read** when the backend serves GET requests. No frontend talks to the database directly.

**In short:**  
- **Landing page** and **Student/Admin frontends** are the UI; they call the **Backend API**; the **Backend** is the only thing that reads/writes the **Database**. The workflow is always: user action → frontend → HTTP request → backend → database (read/write) → response → frontend → UI update.

---

## 1.2 Test Case 1: Landing Page → Lead → Admin (Landing, Frontend, Backend, Database)

This test case shows how a **visitor on the landing page** becomes a **lead in the database** and how the **admin frontend** displays that data.

| Step | Layer | What happens |
|------|--------|----------------|
| 1 | **User** | Opens `http://localhost:5176` (Landing page). |
| 2 | **Landing (frontend)** | User fills Register form: e.g. Name "Ravi Kumar", Email "ravi@example.com", Phone 9876543210, Campus "Main", Program "B.Tech", Specialization "CSE". Clicks **Register**. |
| 3 | **Landing (frontend)** | JavaScript (e.g. `api.js`) sends `POST http://localhost:8000/post_oLead` with body: `{ studentName, pNumber, email, program, specialization, campus, applicationStatus, callStatus }`. |
| 4 | **Backend** | FastAPI receives `POST /post_oLead`, validates schema, gets DB session. |
| 5 | **Backend → Database** | Executes INSERT into `leads` (student_name, p_number, email, program, specialization, campus, application_status, call_status, lead_type='Online'). Commit. |
| 6 | **Backend** | Returns `{ "message": "Lead created successfully", "inserted_id": "..." }` to the landing page. |
| 7 | **Landing (frontend)** | Shows success message and link **"Continue to Application →"** to `http://localhost:5175/register`. |
| 8 | **Admin (frontend)** | Staff opens `http://localhost:5174`, logs in, goes to **Leads**. |
| 9 | **Admin (frontend)** | App calls `GET http://localhost:8000/get_leads`. |
| 10 | **Backend** | FastAPI runs SELECT on `leads` (and joins/derives payment status from `payment_applications`), returns JSON array. |
| 11 | **Database** | Returns rows from `leads` (and related data) to backend. |
| 12 | **Admin (frontend)** | Receives JSON, renders table. "Ravi Kumar" appears with email, phone, Lead type "Online". Clicking the lead calls `GET /getlead/{id}` → backend reads `leads` again → detail view shows. |

**Outcome:** The same data entered on the **landing page** is stored in the **database** and displayed in the **admin frontend**; the **backend** is the only component that talks to the database.

---

## 1.3 Test Case 2: Student Full Journey (Register → Login → Payment → Application → Dashboard)

This test case shows how a **student** goes from registration to a **submitted application** and how each layer (Student frontend, Backend, Database) interacts at every stage.

| Step | Layer | What happens |
|------|--------|----------------|
| 1 | **User** | Opens `http://localhost:5175/register` (Student app). |
| 2 | **Student (frontend)** | User fills registration form (name, email, phone, campus, program, specialization), chooses Email OTP, clicks Send OTP. |
| 3 | **Student (frontend)** | Calls `POST /api/otp/send` with `{ type: "email", email: "..." }`. |
| 4 | **Backend → Database** | Generates OTP, INSERT into `otp_store` (email, code, expires_at). If SMTP configured, sends email. Returns success. |
| 5 | **Student (frontend)** | User enters OTP (e.g. 123456), submits. Calls `POST /api/otp/verify`. |
| 6 | **Backend → Database** | SELECT from `otp_store`, verify code and expiry, DELETE row on success. Returns success. |
| 7 | **Student (frontend)** | Calls `POST /post_oLead` with form data → **Backend** INSERT into `leads`. Then `POST /api/student/phase` with `phase=registration` → **Backend** upsert into `step_cache` (phase_registration). Shows thank-you and **Proceed to Login**. |
| 8 | **Student (frontend)** | User goes to `/login`, enters email, Send OTP, verifies OTP. `POST /api/otp/send`, `POST /api/otp/verify` again. Then `POST /api/student/phase` (phase=login). Redirect to `/payment`. |
| 9 | **Student (frontend)** | On `/payment`, user clicks Pay. Calls `POST /api/payu/init` with amount, name, email, phone. |
| 10 | **Backend → Database** | INSERT into `payment_applications` (transaction_id, payment_status='attempted', amount, email, phone, ...). Returns PayU params (hash, txnid, surl, furl). |
| 11 | **Student (frontend)** | Submits form to PayU gateway; user completes payment; PayU redirects to backend `GET /api/payu/callback?status=success&txnid=...&hash=...`. |
| 12 | **Backend → Database** | Verifies hash, UPDATE `payment_applications` SET payment_status='completed'. Redirects browser to student app `/payment-process?txnid=...&status=success`. |
| 13 | **Student (frontend)** | PaymentProcess page calls `GET /api/payments/?transactionId=...` → **Backend** reads `payment_applications` → returns completed. Frontend calls `POST /api/student/phase` (phase=payment). User clicks "Continue to Application" → `/application`. |
| 14 | **Student (frontend)** | On `/application`, user fills steps (Personal Info, Address, Education, Exam Schedule, etc.). Each save: `POST /api/step/{stepName}/` with session_id, user_id, step, data. |
| 15 | **Backend → Database** | Upsert into `step_cache` (session_id, step, data JSON). On load: `GET /api/step/cache/` → SELECT from `step_cache` → return grouped by session. |
| 16 | **Student (frontend)** | User clicks **Submit Final Application**. Frontend calls `POST /api/application/submit` with `{ email, phone, personal, address, education, examSchedule }`. |
| 17 | **Backend → Database** | Find lead by email/phone; UPDATE `leads` SET application_status='completed'. INSERT into `personal_info`, `personal_address` (if valid pincode), `secondary_education`, `inter_diploma`, `exam_schedule`. Return success. |
| 18 | **Student (frontend)** | On success: completeApplication() (StepContext), `POST /api/student/phase` (phase=application), toast, navigate to `/dashboard`. |
| 19 | **Student (frontend)** | Dashboard may call `GET /api/applications/?email=...` → **Backend** reads `leads` (and payment_applications) → returns list. |

**Outcome:** Registration, login, payment, application draft (step cache), and **final application** (personal_info, address, education, exam_schedule, lead status) are all stored in the **database** via the **backend**; the **Student frontend** only triggers API calls and renders the UI. End-to-end: **Student UI → Backend API → Database** at every step.

---

## 2. User Flows (Step by Step)

### Flow A: Public visitor → Lead (Landing page)

1. **User** opens **Landing page** at `http://localhost:5176`.
2. Fills the **Register** form in the Hero section: Full Name, Email, Phone (+91), Campus, Program, Specialization.
3. Clicks **Register**.
4. **Frontend** sends `POST http://localhost:8000/post_oLead` with JSON:
   - `studentName`, `pNumber` (number), `email`, `program`, `specialization`, `campus`, `applicationStatus`, `callStatus`.
5. **Backend** creates a **Lead** in the database with `lead_type: "Online"`.
6. **Landing page** shows success message and a link: **"Continue to Application →"** pointing to `VITE_STUDENT_APP_URL/register` (default `http://localhost:5175/register`).
7. **Admin** can see this new lead in **Admin app** → **Leads** (after logging in).

**Routing check:** Landing has no React Router; it’s a single page. The only “route” is the external link to the student app.

---

### Flow B: Student – Full journey (Student app)

| Step | URL | What happens | API / Backend |
|------|-----|----------------|---------------|
| 1 | `/register` | Public. **Both email and mobile required.** Student **chooses one** verification: **Mobile OTP** or **Email OTP**. Verifies that one (demo: 123456); submits. Thank-you on same page → **Proceed to Login**. | `POST /api/otp/send`, `POST /api/otp/verify` (or demo in frontend). `POST /post_oLead` – creates lead (email + phone). `POST /api/student/phase` (phase=registration). |
| 2 | `/login` | Protected (requires registration completed). Student enters **email OR mobile**, chooses **Send OTP to Mobile** or **Send OTP to Email**, enters OTP. On success → payment. | `POST /api/otp/send`, `POST /api/otp/verify`. `POST /api/student/phase` (phase=login). Then redirect to `/payment`. |
| 3 | `/payment` | Protected (requires **login completed**). Payment initiation; may redirect to gateway, then return to app. If already paid, skip payment and show "Continue to Application". | `GET /api/student/payment-status/?email=&phone=`, `GET /api/payments/?transactionId=...`, `POST /api/payu/init`, `GET /api/admin/coupons`. |
| 4 | `/payment-process` | Shown after return from PayU. **Success:** "Payment done" → Continue to Application. **Failure:** gateway message, Try Again or Continue to fill application; step context set to payment failed. | `GET /api/payments/?transactionId=...`, `POST /api/student/phase` (phase=payment) on success. |
| 5 | `/application` | Allowed when **payment success** (can submit) or **payment failed** (can fill but not submit). Multi-step form. | `GET /api/student/payment-status/`, `POST /api/step/{stepName}/`, `GET /api/step/cache/`, `GET /api/register/details/?phone=...` or `?email=...`. `POST /api/student/phase` (phase=application) on submit. |
| 6 | `/dashboard` | Protected (requires `application: completed`). Student dashboard. | Optional: `GET /api/applications/?email=...`. |

**Guards:**

- **RouteGuard** uses `StepContext.canAccess(path)`:
  - `/register` → always allowed.
  - `/login` → allowed if `registration === 'completed'`.
  - `/payment`, `/payment-process` → allowed if **`login === 'completed'`**.
  - `/application` → allowed if **`payment === 'success'`** or **`payment === 'failed'`** (failed allows filling the form but not submitting).
  - `/dashboard` → allowed if `application === 'completed'`.
  - Any other path → redirect to `/register`.

**Payment success vs failure:**

- **Success:** "Payment done" message → **Continue to Application** → student fills and can submit.
- **Failure:** Gateway failure message (from PayU response) is shown; **Try Again** (go to `/payment`) or **Continue to fill application** (go to `/application`). On application form, submit is disabled until payment is successful; banner explains. In admin, lead shows **Payment: failed**, **Application: pending** (per step context).

**Abort warning:** The message *"Closing or refreshing during the transaction can lead to failed or incomplete payment..."* is shown **only when the student tries to abort** an ongoing redirect (e.g. closing the tab or refreshing) during payment processing (beforeunload on Payment page when `isProcessing` is true). It is **not** shown on the normal success or failure return views.

**Redirects:**

- `/` and `*` → redirect to `/register`.
- After successful registration → same page thank-you → **Proceed to Login** → `/login`.
- After successful login → `navigate("/payment")`.
- After payment success → application; after application submit → dashboard.
- After payment failure → student can go to **Try Again** (payment) or **Continue to fill application** (no submit until payment success).

---

### Flow C: Admin (Admin app)

| Step | URL | What happens | API / Backend |
|------|-----|----------------|---------------|
| 1 | `/login`, `/login/superadmin`, `/login/counsellor` | Staff logs in (credentials in AuthContext; no backend auth in current code). | None for staff login. |
| 2 | `/` or `/dashboard` | Redirect to dashboard. Dashboard shows stats. | `GET /api/admin/stats` – totalLeads, totalPaymentsCompleted, totalRevenue. |
| 3 | `/leads` | List all leads (online + bulk upload). | `GET /get_leads`. |
| 4 | `/leads/:id` | Lead detail view. | `GET /getlead/{id}`. |
| 5 | `/upload-leads` | Bulk upload CSV/Excel. | `POST /bulk_leads` (FormData with `file`). |
| 6 | `/all-applications`, `/applications` | List applications (from leads + payment status). | `GET /api/admin/applications`. |
| 7 | `/payments` | List all payments. | `GET /payments_all`. |
| 8 | `/upload` | Student upload (Super Admin only). | No API in snippet; UI only. |

**Guards:**

- **AdminGuard**: no user → redirect to `/login`. For routes with `requiredRole="SUPER_ADMIN"` (`/upload`, `/upload-leads`), only SUPER_ADMIN (or same role) can access.
- `/` inside layout → redirect to `/dashboard`.
- Any unknown path → redirect to `/login`.

---

## 3. API ↔ Frontend Mapping (Verification)

Use this to confirm every integration is correct.

| Backend route | Method | Used by | Purpose |
|---------------|--------|---------|---------|
| `/` | GET | Optional (health) | Health check. |
| `/get_leads` | GET | Admin – Leads.tsx | List all leads (each includes `paymentStatus`: completed / failed / pending). |
| `/getlead/{id}` | GET | Admin – LeadDetails.tsx | Single lead (includes `paymentStatus` and `applicationStatus`). |
| `/post_oLead` | POST | Landing Hero, Student Registration.tsx | Create one lead (online). |
| `/bulk_leads` | POST | Admin – LeadUpload.tsx | Bulk upload leads (file). |
| `/payments_all` | GET | Admin – Payments.tsx | List all payments. |
| `/api/admin/stats` | GET | Admin – Dashboard.tsx | Dashboard counts/revenue. |
| `/api/admin/applications` | GET | Admin – AllApplications, Applications | List applications. |
| `/api/admin/coupons` | GET | Student – Payment.tsx | Coupon codes. |
| `/api/register/details/?phone=` or `?email=` | GET | Student – ApplicationForm.tsx | Get lead by phone or email (prefill). |
| `/api/otp/send` | POST | Student – Registration, StudentLogin; otp.ts when `VITE_USE_REAL_OTP=true` | Send OTP to email or phone (stub; replace with real SMS/email provider). |
| `/api/otp/verify` | POST | Student – Registration, StudentLogin; otp.ts | Verify OTP (stub: accepts 123456). |
| `/api/student/phase` | POST | Student – phase.ts (registration, login, payment, application) | Record phase for audit. |
| `/api/step/{stepName}/` | POST | Student – ApplicationForm.tsx | Save step cache. |
| `/api/step/cache/` | GET | Student – ApplicationForm.tsx | Get cached steps. |
| `/api/application/submit` | POST | Student – ApplicationForm.tsx (on final submit) | Persist full application to DB: lead (application_status=completed), personal_info, personal_address, secondary_education, inter_diploma, exam_schedule. |
| `/api/payments/?transactionId=` | GET | Student – Payment.tsx, PaymentForm.tsx | Payment status. |
| `/api/payment-application/` | POST | Student – Payment.tsx, PaymentForm.tsx, PaymentProcess.tsx | Record payment attempt/completion. |
| `/api/applications/?email=` | GET | Student – ApplicationPreview.tsx | Applications by email. |

All frontend calls use `apiUrl(path)` so the base URL is `VITE_API_URL` or `http://localhost:8000`. Landing uses its own `api.js` with the same idea.

### 3.1 Where application data is stored (database)

All application data is persisted in the connected PostgreSQL database:

| Data | Table(s) | When written |
|------|----------|--------------|
| Leads (landing + registration) | `leads` | `POST /post_oLead` (landing, student register). |
| Bulk leads | `leads` | `POST /bulk_leads`. |
| Payment attempts & completions | `payment_applications` | `POST /api/payment-application/`, PayU callback. |
| Legacy payment records | `payments_all` | `POST /payments_gateway`, PayU (if used). |
| Step-by-step form draft | `step_cache` | `POST /api/step/{stepName}/` (per step). |
| Phase audit (registration/login/payment/application) | `step_cache` | `POST /api/student/phase`. |
| **Final application (personal, address, education, exam)** | `personal_info`, `personal_address`, `secondary_education`, `inter_diploma`, `exam_schedule` | **`POST /api/application/submit`** (student final submit). |
| Lead application status | `leads.application_status` | Updated to `completed` on `POST /api/application/submit`. |
| OTP codes | `otp_store` | `POST /api/otp/send`. |
| Coupons | `coupons` | Admin/seed. |
| Document uploads (legacy) | `education_documents` | `POST /upload_documents`. |

Student app reads/writes only via the above APIs; all data is fetched from or stored in the database.

---

## 4. Routing Summary (Quick Reference)

### Landing (vignan-admissions-landing)

- Single page; no React Router.
- Success link: `STUDENT_APP_URL + '/register'` (default `http://localhost:5175/register`).

### Student app (React Router)

| Path | Access | Redirect if not allowed |
|------|--------|--------------------------|
| `/` | — | → `/register` |
| `/register` | Public | — |
| `/login` | Registration completed | → `/register` |
| `/payment` | **Login completed** | → `/register` |
| `/payment-process` | Login completed | → `/register` |
| `/application` | **Payment completed** | → `/register` |
| `/dashboard` | Application completed | → `/register` |
| `*` | — | → `/register` |

### Admin app (React Router)

| Path | Access | Redirect if not allowed |
|------|--------|--------------------------|
| `/login`, `/login/superadmin`, `/login/counsellor` | Public | — |
| `/`, `/dashboard`, `/leads`, `/leads/:id`, `/all-applications`, `/applications`, `/payments` | Logged-in (any role) | → `/login` |
| `/upload`, `/upload-leads` | SUPER_ADMIN only | → `/login` or “Unauthorized” |
| `*` | — | → `/login` |

---

## 5. Environment Variables (Must Be Correct for Live Test)

| App | Variable | Default | Used for |
|-----|----------|---------|----------|
| Landing | `VITE_API_URL` | `http://localhost:8000` | POST /post_oLead. |
| Landing | `VITE_STUDENT_APP_URL` | `http://localhost:5175` | “Continue to Application” link. |
| Admin | `VITE_API_URL` | `http://localhost:8000` | All API calls. |
| Student | `VITE_API_URL` | `http://localhost:8000` | All API calls. |
| Backend | `DATABASE_URL` | `postgresql+asyncpg://postgres:postgres@localhost:5432/nitin_crm` | DB. |
| Backend | `CORS_ORIGINS` | Includes 5173–5176, 127.0.0.1 | Browser requests from all three frontends. |

For **local testing**, defaults are fine. For **different hosts/ports**, set the env vars and restart (and rebuild frontends if you change VITE_*).

---

## 5.1 Automated Database and Tables

The application **creates the database and all tables automatically** on backend startup. No manual SQL or pgAdmin steps are required.

1. **Database**  
   When the backend starts, it connects to PostgreSQL’s default `postgres` database and creates the application database (e.g. `nitin_crm`) if it does not already exist. This is implemented in `app/db_init.py` and uses the same credentials as `DATABASE_URL`.

2. **Tables**  
   Immediately after ensuring the database exists, the backend runs SQLAlchemy’s `Base.metadata.create_all`, which creates all tables defined in `app/models.py` (e.g. `leads`, `payment_applications`, `step_cache`, `personal_info`, `otp_store`, etc.) if they are missing. Existing tables are left unchanged.

3. **When it runs**  
   Every time you start the API (e.g. `npm run start:backend` or `uvicorn app.main:app`), the startup sequence runs: ensure database → create any missing tables. Safe to run repeatedly.

**Requirement:** PostgreSQL server must be running and the `postgres` user (or the user in `DATABASE_URL`) must be able to create databases. Set `DATABASE_URL` (and optionally `DATABASE_URL_SYNC`) in `vignanCRM-main/vignanCRM-main/.env` with the correct password.

---

## 6. Pre-Flight Checklist (Before Live Test)

- [ ] **PostgreSQL** server is running (database and tables are created automatically by the backend on first start).
- [ ] **Backend** dependencies: `pip install -r requirements.txt` in `vignanCRM-main/vignanCRM-main`.
- [ ] **Backend** `.env`: set `DATABASE_URL` with your Postgres user and password (see `.env.example`).
- [ ] **Frontend** dependencies: run `npm run install:all` from NITIN CRM root (or install in each app).
- [ ] **Ports free:** 8000 (backend), 5176 (landing), 5174 (admin), 5175 (student).
- [ ] **Landing** (optional): copy `vignan_LandingPage/.../vignan-admissions-landing/.env.example` to `.env` if you need to override API or student URL.
- [ ] Start all: from root run `npm run dev` (or start backend + each frontend separately).

---

## 6.1 Production Build and Run

**Prerequisites:** PostgreSQL server running; backend `.env` set with `DATABASE_URL` (database and tables are created automatically on first backend start).

From the **NITIN CRM** root (`e:\NITIN CRM`):

1. **Install dependencies** (once):  
   `npm run install:all`  
   Backend: `cd vignanCRM-main/vignanCRM-main && pip install -r requirements.txt`

2. **Production build** (all three frontends):  
   `npm run build`  
   Builds: Landing → `vignan_LandingPage/.../dist`, Admin → `vignanCRM-main/.../frontend/admin-app/dist`, Student → `.../student-app/dist`.

3. **Run the full stack** (backend + built frontends):  
   `npm run start`  
   - Backend: `http://localhost:8000` (FastAPI)  
   - Landing: `http://localhost:5176` (Vite preview)  
   - Admin: `http://localhost:5174` (Vite preview)  
   - Student: `http://localhost:5175` (Vite preview)  

To run only the backend: `npm run start:backend`. To run only one frontend preview: `npm run start:preview:landing` (or `admin` / `student`).

**If the backend fails with "password authentication failed for user postgres":**  
PostgreSQL is running but the password in `DATABASE_URL` does not match. In `vignanCRM-main/vignanCRM-main` create or edit `.env` and set:

`DATABASE_URL=postgresql+asyncpg://postgres:YOUR_ACTUAL_PASSWORD@localhost:5432/nitin_crm`

Replace `YOUR_ACTUAL_PASSWORD` with your PostgreSQL `postgres` user password. The backend will create the database and tables automatically on startup. Then run `npm run start` again.

---

## 7. End-to-End Test Script (Verify Integrations)

Do these in order; each step assumes the previous one passed.

### 7.1 Backend and CORS

1. Open `http://localhost:8000/` → expect `{"message":"Backend running","status":"ok"}`.
2. From browser console on `http://localhost:5176` (landing):  
   `fetch('http://localhost:8000/get_leads').then(r=>r.json()).then(console.log)`  
   → expect array (possibly empty). If CORS error, backend `CORS_ORIGINS` is wrong or backend not running.

### 7.2 Landing → Lead → Admin

1. Open **Landing** `http://localhost:5176`.
2. Fill Register form (valid 10-digit phone, email, campus, program, specialization) → Submit.
3. Expect success message and “Continue to Application” link.
4. Open **Admin** `http://localhost:5174` → Login (use whatever credentials your AuthContext accepts).
5. Go to **Leads** → the new lead should appear with the same name/email/phone and **Lead type** “Online” (or equivalent).
6. Click the lead → **Lead details** should load (uses `GET /getlead/{id}`).

### 7.3 Student registration (creates lead)

1. Open **Student app** `http://localhost:5175` (or click “Continue to Application” from landing).
2. You should land on `/register`.
3. Fill form (email + mobile required), choose Mobile or Email OTP, use OTP **123456**, submit.
4. Expect thank-you and **Proceed to Login** → go to `/login`.
5. On `/login`, enter email or mobile, send OTP, verify **123456** → redirect to `/payment`.
6. In **Admin** → **Leads**, you should see this registration (lead created by `POST /post_oLead`).

### 7.4 Admin – Leads, Applications, Payments, Upload

1. **Leads** → List loads (`GET /get_leads`), click one → detail loads (`GET /getlead/:id`).
2. **All Applications / Applications** → List loads (`GET /api/admin/applications`).
3. **Payments** → List loads (`GET /payments_all`).
4. **Upload leads** (Super Admin) → Upload a small CSV with columns e.g. Student Name, Phone Number, email, Program, Specialization, Campus → expect “Inserted count” and leads in list.

### 7.5 Student – Payment and application (full flow)

1. After login you are on `/payment`. Complete payment (test gateway or PayU); on return you land on `/payment-process` then can go to `/application`.
2. On `/application`, fill steps (Payment, Personal Info, Education, Documents, Exam Schedule, Review). Step data is cached via `POST /api/step/{stepName}/` and `GET /api/step/cache/`.
3. Click **Submit Final Application**. Frontend calls `POST /api/application/submit` with personal, address, education, examSchedule; backend updates lead `application_status` to `completed` and inserts into `personal_info`, `personal_address`, `secondary_education`, `inter_diploma`, `exam_schedule`.
4. After success, student is redirected to `/dashboard` (RouteGuard allows because application is completed).

### 7.6 Cross-origin “Continue to Application”

1. On **Landing** success screen, click **“Continue to Application”**.
2. Browser should open `http://localhost:5175/register` (or your `VITE_STUDENT_APP_URL`).
3. No 404; student app registration page loads.

---

## 7.7 Protecting code and data from browser console exposure

- **Production builds** for all frontends (Landing, Student, Admin) use `sourcemap: false` and drop `console` / `debugger`, so deployed code does not expose source maps or log sensitive data to the console.
- **Confidential data** must never live only in the frontend; keep it on the backend and return only what the UI needs. See **SECURITY.md** in the project for details.

---

## 8. Common Issues and Fixes

| Symptom | Likely cause | Fix |
|---------|---------------------|-----|
| CORS error when landing or student calls API | Backend CORS_ORIGINS doesn’t include frontend origin | Add that origin to `CORS_ORIGINS` (or use default list that includes 5173–5176). |
| “Continue to Application” goes to wrong URL | Wrong or missing `VITE_STUDENT_APP_URL` | Set in landing `.env` and restart landing dev server. |
| Admin/Student API calls 404 or wrong host | Wrong `VITE_API_URL` or backend not running | Set `VITE_API_URL=http://localhost:8000` (or your backend URL); restart dev server. |
| Lead not showing in Admin after landing submit | Backend error or DB not running | Check backend logs; ensure DB exists and migrations/tables created. |
| Student redirected to `/register` when opening `/application` | StepContext: registration not completed | Complete registration (OTP 123456) and submit once. |
| Admin “Unauthorized” on upload/upload-leads | User role is not SUPER_ADMIN | Log in as Super Admin (or adjust AuthContext role for test user). |
| Payment or payment-process fails | Payment gateway or transaction ID handling | Confirm backend routes and student app use same `transactionId`; check `/api/payments/` and `/api/payment-application/`. |

---

## 9. Summary: Are Routings and Integrations Correct?

- **Landing** → **Backend** `POST /post_oLead`: correct; creates lead; admin sees it in Leads.
- **Landing** → **Student app** link: correct if `VITE_STUDENT_APP_URL` is the student app base (e.g. `http://localhost:5175`).
- **Student app** routes and guards: consistent with StepContext (register → login → payment → application → dashboard).
- **Admin app** routes and guards: consistent with AuthContext and role-based access.
- **All API endpoints** used by the three frontends exist on the backend and match the table in Section 3.
- **Data persistence:** All application data is stored in the connected database: leads, payment_applications, step_cache (drafts + phase audit), and on final submit `POST /api/application/submit` writes to leads (application_status), personal_info, personal_address, secondary_education, inter_diploma, exam_schedule. Data is read from the database via the APIs listed in Section 3.

Use **Section 7** as your live test script and **Section 8** to fix any errors you see. After that, the application is ready for live testing and further deployment (e.g. AWS) with the same URLs set via environment variables.
