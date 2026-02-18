# NITIN CRM – Routing and API Reference

This document audits **backend routes**, **frontend routes**, and **database usage** so all routings are consistent and reachable.

---

## 1. Backend routes (FastAPI)

All routes are defined in `app/main.py`. Database dependency per route:

| Route | Method | DB used | Purpose |
|-------|--------|---------|---------|
| `/` | GET | — | Health |
| `/api/config` | GET | — | Public config (apiUrl, studentAppUrl) |
| **Master (owner)** | | | |
| `/api/master/setup` | POST | master | First master user |
| `/api/master/login` | POST | master | Master login |
| `/api/master/requests` | GET | org | List admin requests |
| `/api/master/requests/{id}/review` | POST | org | Approve/reject request |
| `/api/master/organizations` | GET | org | List organizations |
| `/api/master/admins` | GET | org | List admins |
| `/api/master/admins` | POST | org | Create admin |
| `/api/master/admins/{id}` | PATCH | org | Update admin |
| `/api/master/usage` | GET | org | Usage logs |
| `/api/master/tokens` | GET | owner | List access tokens |
| `/api/master/tokens` | POST | owner | Create token |
| `/api/master/tokens/{id}/send-email` | POST | owner | Send token by email |
| `/api/validate-access-key` | POST | owner | Validate key |
| **Admin** | | | |
| `/api/admin/request-access` | POST | org | Request access |
| `/api/admin/login` | POST | org | Admin login (email+password or access_key) |
| `/api/admin/coupons` | GET | org | List coupons (optional auth) |
| `/api/admin/applications` | GET | org | List applications (optional auth) |
| `/api/admin/stats` | GET | org | Dashboard stats (optional auth) |
| `/api/admin/payments` | GET | org | List payments (optional auth) |
| **Leads / legacy** | | | |
| `/get_leads` | GET | org | All leads |
| `/post_oLead` | POST | org | Single lead |
| `/bulk_leads` | POST | org | Bulk upload leads |
| `/getlead/{lead_id}` | GET | org | Lead by ID (includes telecall_at, whatsapp_at, sms_at, email_at) |
| `PATCH /api/leads/{lead_id}/contact` | PATCH | org | Record contact channel (body: `{ "channel": "telecall" \| "whatsapp" \| "sms" \| "email" }`); admin auth required |
| `POST /api/student/register` | POST | org | Student registration (name, email, phone; optional password). Enforces unique email and phone. |
| `POST /api/student/login` | POST | org | Student login with password (login_id = email or phone, password). |
| **Payments / application** | | | |
| `/payments_all` | GET | org | All payments (legacy) |
| `/api/payments/` | GET | org | Payment by transactionId |
| `/api/payment-application/` | POST | org | Record payment attempt |
| `/api/payu/init` | POST | org | PayU init |
| `/api/payu/callback` | GET | org | PayU callback |
| `/api/payment/test-complete` | POST | org | Test complete |
| **Student / steps** | | | |
| `/api/step/{step_name}/` | POST | org | Cache step |
| `/api/step/cache/` | GET | org | Get step cache |
| `/api/otp/send` | POST | org | Send OTP |
| `/api/otp/verify` | POST | org | Verify OTP |
| `/api/student/phase` | POST | org | Record phase |
| `/api/register/details/` | GET | org | Registration details (phone/email) |
| `/api/student/payment-status/` | GET | org | Payment status |
| `/api/application/submit` | POST | org | Submit application |
| `/api/applications/` | GET | org | Applications by email |
| **Other legacy** | | | |
| `/payments_gateway` | POST | org | Legacy gateway |
| `/payments_success` | GET | org | Success list |
| `/exam_scheduler` | POST | org | Exam scheduler |
| `/personal_info` | POST | org | Personal info |
| `/per_addr` | POST | org | Permanent address |
| `/sEducation` | POST | org | Secondary education |
| `/interupload` | POST | org | Inter/Diploma |
| `/upload_documents` | POST | org | Upload documents |

**DB legend:** `master` = get_master_db (owner DB if OWNER_DATABASE_URL set, else org); `owner` = get_owner_db_safe (owner DB only); `org` = get_db (organization DB).

---

## 2. Frontend routes and API usage

### 2.1 Admin app (`frontend/admin-app`)

**Router:** `App.tsx` (React Router).

| Frontend path | Component | API calls |
|---------------|-----------|-----------|
| `/login` | Login | — (links to superadmin/counsellor) |
| `/login/superadmin` | SuperAdminLogin | `POST /api/admin/login` |
| `/login/counsellor` | CounsellorLogin | `POST /api/admin/login` |
| `/request-access` | RequestAccess | `POST /api/admin/request-access` |
| `/dashboard` | Dashboard | `GET /api/admin/stats` |
| `/leads` | Leads | `GET /get_leads` |
| `/leads/:id` | LeadDetails | `GET /getlead/{id}` |
| `/all-applications` | AllApplications | `GET /api/admin/applications` |
| `/applications` | Applications | `GET /api/admin/applications` |
| `/payments` | Payments | `GET /api/admin/payments` |
| `/upload` | StudentUpload | (offline applications) |
| `/upload-leads` | LeadUpload | `POST /bulk_leads` |

**Guards:** `AdminGuard` wraps protected routes; `AdminLayout` + `Sidebar` show nav. All above paths are reachable; **Upload Leads** is in the sidebar for SUPER_ADMIN.

**Default redirect:** `/` → `/dashboard` (if authenticated), else `/login`. `*` → `/login`.

---

### 2.2 Master panel (`frontend/master-panel`)

**Router:** `App.tsx` (React Router).

| Frontend path | Component | API calls |
|---------------|-----------|-----------|
| `/login` | Login | `POST /api/master/login` |
| `/setup` | Setup | `POST /api/master/setup` |
| `/dashboard/*` | Dashboard (tabs) | See below |

**Dashboard tabs and APIs:**

| Tab | API |
|-----|-----|
| Admin requests | `GET /api/master/requests`, `POST /api/master/requests/{id}/review` |
| Organizations | `GET /api/master/organizations` |
| Admins | `GET /api/master/admins` |
| Usage | `GET /api/master/usage?limit=100` |
| Access tokens | `GET /api/master/tokens`, `POST /api/master/tokens`, `POST /api/master/tokens/{id}/send-email` |

**Guard:** `MasterGuard` wraps `/dashboard/*`. Default: `/` and `*` → `/dashboard`.

---

### 2.3 Student app (`frontend/student-app`)

**Router:** `App.tsx` (React Router).

| Frontend path | Component | API calls |
|---------------|-----------|-----------|
| `/login` | StudentLogin | `GET /api/register/details/?phone=...` (and phase) |
| `/register` | Redirect to `/login` | — |
| `/payment` | Payment | `GET /api/student/payment-status/`, `GET /api/payments/?transactionId=`, `GET /api/admin/coupons`, `POST /api/payment/test-complete`, `POST /api/payu/init` |
| `/payment-process` | PaymentProcess | `GET /api/payments/?transactionId=`, `POST /api/payment-application/` |
| `/application` | ApplicationForm | `POST /api/step/{step}/`, `GET /api/register/details/`, `GET /api/student/payment-status/`, `GET /api/step/cache/`, `POST /api/payu/init`, `POST /api/application/submit` |
| `/dashboard` | StudentDashboard | — |

**Other:** Registration.tsx uses `POST /post_oLead`. ApplicationPreview uses `GET /api/applications/?email=`. OTP service: `POST /api/otp/send`, `POST /api/otp/verify`. Phase: `POST /api/student/phase`. Steps/PaymentForm: `GET /api/payments/`, `POST /api/payment-application/`.

**Guard:** `RouteGuard` wraps payment, payment-process, application, dashboard. Default: `/` and `*` → `/login`.

---

## 3. Database connectivity summary

| Backend dependency | Database | When used |
|--------------------|----------|-----------|
| `get_db` | Organization DB (`DATABASE_URL`) | Leads, payments, applications, orgs, admins, OTP, steps, student APIs, admin panel data |
| `get_master_db` | Owner DB if `OWNER_DATABASE_URL` set, else org DB | Master setup, master login |
| `get_owner_db_safe` | Owner DB only (503 if not set) | Validate access key, list/create tokens, send token email |

**Files:** Org DB → `app/database.py`, `app/models.py`, `app/db_init.py` (ensure_database_exists). Owner DB → `app/owner_database.py`, `app/owner_models.py`, `app/db_init.py` (ensure_owner_database_exists).

---

## 4. Checklist

- [x] All admin-app routes have corresponding backend endpoints and are reachable via Sidebar or direct navigation.
- [x] Master panel routes and token/request/organization/admin/usage APIs align.
- [x] Student app routes and step/payment/application/OTP/register APIs align.
- [x] Upload Leads (`/upload-leads`) added to admin Sidebar for SUPER_ADMIN.
- [x] Protected routes use AdminGuard (admin), MasterGuard (master), RouteGuard (student).
- [x] Backend uses correct DB per route (master vs owner vs org).
