# Pre-Production Checklist – NITIN CRM

Use this before testing and production deployment.

---

## 1. Backend (FastAPI)

### 1.1 Fixes applied (final check)

- **`get_master_db`** – Moved definition above `get_current_master` so the app imports without `NameError`. Master panel and admin routes that use master DB now load correctly.
- **Student register** – `program`, `campus`, `specialization` are **required** (schema + API). Duplicate email/phone rejected.
- **Payment** – Transaction ID unique; one completed payment per phone; placeholder phone `9999999999` rejected. PayU init and payment-application enforce these.
- **Strict validation** – Email, phone (10 digits), password validated on register, login, PayU init, payment-application, OTP, lead, and application submit.
- **Communicate** – Leads table and LeadDetails use a single **Communicate** column/section with Telecall, WhatsApp, SMS, Email icons; each records contact and opens the channel (tel:/wa.me/sms:/mailto:).
- **Resend OTP** – Registration (phone + email modals) and Student Login have “Resend OTP” with 60s cooldown.

### 1.2 Environment (production)

In `.env` or environment, set:

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | PostgreSQL async URL (e.g. `postgresql+asyncpg://user:pass@host:5432/nitin_crm`) |
| `DATABASE_URL_SYNC` | Same DB, sync driver (migrations/pandas) |
| `CORS_ORIGINS` | Comma-separated frontend origins (student, admin, landing URLs) |
| `JWT_SECRET` or `JWT_SECRET_KEY` | **Strong secret** in production |
| `API_BASE_URL` | Public URL of this API (for PayU callback, links) |
| `STUDENT_APP_URL` | Student app URL (payment return, redirects) |
| `FRONTEND_PAYMENT_RETURN_URL` | Where to redirect after PayU (e.g. `{STUDENT_APP_URL}/payment-process`) |
| `PAYU_MERCHANT_KEY`, `PAYU_MERCHANT_SALT` | PayU production keys when going live |
| `PAYU_PAYMENT_URL` | PayU endpoint (production vs test) |
| `SMTP_*` | If sending real OTP emails and access-key emails |
| `OWNER_DATABASE_URL` | Only on owner backend (master panel + tokens) |
| `OWNER_VALIDATION_API_URL` | Only on org backend; URL of owner API for access-key validation |

See `.env.example` in project root and in each frontend (`frontend/admin-app`, `frontend/student-app`) for `VITE_API_URL`.

### 1.3 Database

- **New install:** Run app so `Base.metadata.create_all(engine)` (or your migration) creates tables.
- **Existing DB:** If you added unique constraints on `leads.email` and `leads.p_number`, ensure there are **no duplicates** before applying (see `DATABASE_KEYS.md`). Same for `payment_applications.transaction_id` (already unique in model).
- **Admin users:** Unique (organization_id, email) on `admin_users` is in the model; apply migration if the table was created earlier.

---

## 2. Frontend

### 2.1 Build / env

- **Admin app:** Set `VITE_API_URL` to backend API URL (e.g. `https://api.yourdomain.com`). Default is `http://localhost:8000`.
- **Student app:** Same `VITE_API_URL` for API calls (register, login, OTP, payment, application).
- **Landing / master panel:** Set if they call the same API.

### 2.2 Registration (student)

- Form requires **Program**, **Campus**, **Specialization** (dropdowns). Register button is disabled until all three are selected.
- Payload sends `program`, `campus`, `specialization` as non-empty strings; backend rejects if missing or empty.

### 2.3 Payment (student)

- PayU init and payment-application require a **valid 10-digit phone**; placeholder `9999999999` is rejected. Ensure the payment page only initiates when the user has a real phone (from login/registration).

---

## 3. Manual test scenarios (suggested)

1. **Health** – `GET /` and `GET /api/config` return 200.
2. **Student registration** – Fill name, email, phone, program, campus, specialization; verify with OTP (phone or email); use Resend OTP once; submit. Then try same email/phone again (expect “already registered”).
3. **Student login** – OTP (phone and email) and password login; Resend OTP in OTP flow.
4. **Payment** – Init PayU (or test-complete); ensure one completed payment per phone; duplicate transaction ID rejected.
5. **Admin** – Login (email+password or access_key); open Leads; use **Communicate** icons (Telecall, WhatsApp, SMS, Email) on a row; open LeadDetails and use Communicate section; confirm contact is recorded and link opens.
6. **Master panel** (if owner DB configured) – Setup first master; login; create access token; optional: send key by email.

---

## 4. Tests (pytest)

- Run: `pytest tests/ -v` from project root.
- **Note:** If you see `TestClient(app)` TypeError (e.g. “unexpected keyword argument 'app'”), align `httpx` and `starlette` versions with FastAPI, or use the pattern recommended by your FastAPI version.
- `tests/test_access_key_workflow.py` covers health, config, validate-access-key, admin login validations.

---

## 5. Security reminders

- Do **not** commit `.env` or secrets. Use `.env.example` as a template only.
- In production: strong `JWT_SECRET`, HTTPS, restrict `CORS_ORIGINS` to real frontend origins, use PayU production keys and URL.

---

## 6. Docs reference

- **ROUTING.md** – Backend and frontend routes.
- **WORKFLOW_AND_TESTING.md** – Owner vs org, access-key flow, config.
- **DATABASE_KEYS.md** – PKs, unique keys, FKs per table.
