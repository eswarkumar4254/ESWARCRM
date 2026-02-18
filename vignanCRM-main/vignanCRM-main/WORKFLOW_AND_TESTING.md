# NITIN CRM – Workflow and Testing

This document describes the **owner vs organization** setup, the **access-key workflow**, and how to test end-to-end.

---

## Quick reference (curl)

```bash
# Health
curl -s http://localhost:8000/ | jq

# Validate access key (owner backend; replace KEY with a token)
curl -s -X POST http://localhost:8000/api/validate-access-key -H "Content-Type: application/json" -d '{"access_key":"NITIN-CRM-DEMO-001"}' | jq

# Admin login with access key (org backend or same backend)
curl -s -X POST http://localhost:8000/api/admin/login -H "Content-Type: application/json" -d '{"access_key":"NITIN-CRM-DEMO-001"}' | jq

# Admin login with email + password
curl -s -X POST http://localhost:8000/api/admin/login -H "Content-Type: application/json" -d '{"email":"admin@example.com","password":"ChangeMe123"}' | jq

# Master login (owner backend; then use token in Authorization: Bearer <token>)
curl -s -X POST http://localhost:8000/api/master/login -H "Content-Type: application/json" -d '{"email":"master@example.com","password":"yourpassword"}' | jq
```

**Run tests:** `pytest tests/test_access_key_workflow.py -v` (from backend root; requires `pytest`).

---

## 1. Architecture Overview

| Role | Database | Where it runs | Purpose |
|------|----------|---------------|---------|
| **Owner (you)** | **Owner DB** (`OWNER_DATABASE_URL`) | Your local machine | Master login, access tokens, validate keys |
| **Organization** | **Organization DB** (`DATABASE_URL`, e.g. `nitin_crm`) | Cloud (or local) | Leads, applications, payments, orgs, admins |

- **Owner DB** stores:
  - Master user(s) for the master panel
  - Access tokens (keys you create and share with organizations)
- **Organization DB** stores:
  - Organizations, admin users, leads, payments, applications, etc.
  - When an admin logs in with an **access key**, the backend validates the key (against owner DB or owner API), then **auto-creates** that org and admin in the **organization** DB and returns a JWT.

---

## 2. Configuration

### Owner backend (your machine)

- Set **OWNER_DATABASE_URL** to your local owner database, e.g.  
  `postgresql+asyncpg://postgres:admin123@localhost:5432/crm_owner`
- Optionally set **DATABASE_URL** if you also run an org DB locally for testing.
- Expose the backend (or at least the validation endpoint) so org backends can call it, e.g. **ngrok** or a VPS:
  - `ngrok http 8000` → use the HTTPS URL as the **owner API base URL**.

### Organization backend (e.g. nitin_crm on cloud)

- Set **DATABASE_URL** to that organization’s database (e.g. `nitin_crm` on cloud).
- Set **OWNER_VALIDATION_API_URL** to the owner’s API base URL (e.g. `https://abc123.ngrok.io`).
- Do **not** set **OWNER_DATABASE_URL** on the org backend.

---

## 3. Workflows

### 3.1 Master panel (owner)

1. **First time:** Open master panel → **Setup** → create first master user (email + password). Stored in **owner DB** when `OWNER_DATABASE_URL` is set.
2. **Later:** **Login** with that email/password. Master panel uses **owner DB** for auth when owner DB is configured.
3. **Access tokens tab:** Create tokens (organization name, official email, optional notes). Backend generates a random key and stores it in **owner DB**. Share the **token key** with the organization; they enter it on the **admin login** page.
4. **Predefined keys:** On first startup with owner DB, the app seeds a few predefined token keys (see section 5). You can share those keys immediately with admins for instant login.
5. **Share keys by email:** In the **Access tokens** tab, each token row has a **Send to** email field (defaults to the token’s official email) and a **Send** button. Click **Send** to email the access key to that address. Configure **SMTP_HOST**, **SMTP_USER**, **SMTP_PASSWORD** (and optionally **SMTP_FROM**) in your environment so the backend can send mail. For predefined tokens with `.local` emails, type the real admin email in **Send to** and click **Send** to share the key.

### 3.2 Admin login – two ways

**A) Email + password (existing)**  
- Admin has already been created (e.g. by request-access + master approval, or by access-key flow earlier).  
- They use **Admin panel** → Super Admin or Counsellor login → enter **email** and **password**.  
- Backend validates against **organization DB** and returns JWT.

**B) Access key (instant approval)**  
- You have shared an **access key** (from master panel or from the predefined list).  
- Admin goes to **Admin panel** → Super Admin or Counsellor login → enters **only the access key** in the “Access key (from CRM provider)” field (email/password can be left blank).  
- Backend:
  1. If this backend has **owner DB**: looks up the key in **owner DB**.
  2. Else if **OWNER_VALIDATION_API_URL** is set: **POST** to `{OWNER_VALIDATION_API_URL}/api/validate-access-key` with `{ "access_key": "<key>" }`.
  3. If valid: creates or gets **Organization** and **AdminUser** in the **organization DB** (default password `ChangeMe123`), then returns JWT.  
- Admin is logged in; they can change password later if needed.

### 3.3 Request access (optional path)

- Someone submits **Request access** with organization name and official email (stored in **organization DB** as `AdminRequest`).
- Master (in master panel) sees **Admin requests**, approves or rejects.
- On approve, backend creates **Organization** and first **AdminUser** in **organization DB** and notifies (e.g. “First admin created with email and temp password ChangeMe123”).

Access keys bypass this: no request needed; key entry alone triggers validation and auto-creation.

---

## 4. API Endpoints (relevant to workflow)

| Endpoint | Who | Purpose |
|----------|-----|---------|
| `POST /api/master/setup` | Public (first use only) | Create first master user (owner DB if configured) |
| `POST /api/master/login` | Public | Master login (owner DB if configured) |
| `GET /api/master/requests` | Master | List admin access requests (org DB) |
| `POST /api/master/requests/{id}/review` | Master | Approve/reject request (org DB) |
| `GET /api/master/tokens` | Master | List access tokens (owner DB; 503 if no owner DB) |
| `POST /api/master/tokens` | Master | Create access token (owner DB) |
| `POST /api/master/tokens/{id}/send-email` | Master | Send token key by email (body: optional `to_email`; uses SMTP) |
| `POST /api/validate-access-key` | Org backend or same backend | Validate key, return `valid`, `organization_name`, `official_email` (owner DB) |
| `POST /api/admin/login` | Public | Admin login: body `email`+`password` **or** `access_key` |
| `POST /api/admin/request-access` | Public | Submit admin access request (org DB) |

---

## 5. Predefined Token Keys (Owner DB)

On **first startup** with **OWNER_DATABASE_URL** set, the app seeds the following **predefined** access tokens in the owner database. You can share these keys with admins for **instant login** (no manual token creation needed).

| Token key | Organization name | Official email |
|-----------|-------------------|----------------|
| `NITIN-CRM-DEMO-001` | Demo College | admin@democollege.local |
| `NITIN-CRM-DEMO-002` | Test Institute | admin@testinstitute.local |
| `NITIN-CRM-DEMO-003` | Sample Organization | admin@sampleorg.local |

- Seeds are inserted only if a token with that `token_key` does not already exist (idempotent).
- Admins using these keys will get an org and super-admin user created in the **organization** DB with the above email and default password `ChangeMe123`.
- **Share by email:** In the master panel **Access tokens** tab, use the **Send to** field and **Send** button to email any token key (including predefined) to an admin. Requires SMTP_* env vars. You can override the recipient: e.g. for predefined tokens with `.local` emails, type the real admin email in **Send to** and click **Send**.
- **Mark as used:** When an admin logs in with an access key and this backend has **owner DB** (`OWNER_DATABASE_URL`), the token is marked `is_used=True` and `used_at` set after successful login. The master panel **Access tokens** tab then shows "Used" and "Used at" for that key. When the org backend uses **OWNER_VALIDATION_API_URL** (remote validation), the owner DB is not updated by the org backend.
- **Code:** List is in `app/main.py` as `PREDEFINED_ACCESS_TOKENS`; `seed_predefined_tokens()` runs at startup when owner DB is set. To add more, edit that list and restart.

---

## 6. Testing Checklist

### Owner backend (local, with OWNER_DATABASE_URL)

1. Set `.env`: `OWNER_DATABASE_URL=postgresql+asyncpg://postgres:YOUR_PASS@localhost:5432/crm_owner`
2. Start backend: `uvicorn app.main:app --reload`
3. Open master panel (e.g. `http://localhost:5178`). If no master exists, complete **Setup** (email + password).
4. **Login** to master panel. Go to **Access tokens** tab.
5. Verify predefined tokens appear (e.g. `NITIN-CRM-DEMO-001`, `NITIN-CRM-DEMO-002`, `NITIN-CRM-DEMO-003`).
6. Create a new token: fill organization name and official email → **Create token** → copy the key.
7. Call `POST /api/validate-access-key` with `{"access_key": "NITIN-CRM-DEMO-001"}` → expect `valid: true`, `organization_name`, `official_email`.

### Organization backend (e.g. same machine for testing)

1. Set `.env`:  
   - `DATABASE_URL=postgresql+asyncpg://postgres:YOUR_PASS@localhost:5432/nitin_crm`  
   - `OWNER_VALIDATION_API_URL=http://localhost:8000` (if owner backend runs on 8000; or use ngrok URL)
2. Start this backend on a **different port** if needed, e.g. `uvicorn app.main:app --port 8001`
3. Open **admin app** (e.g. `http://localhost:5174`) → Super Admin or Counsellor login.
4. Leave email/password empty; enter **Access key**: `NITIN-CRM-DEMO-001` → Submit.
5. Expect redirect to dashboard and JWT stored. In org DB, verify **Organization** “Demo College” and **AdminUser** `admin@democollege.local` exist.
6. Logout, then login again with **email** `admin@democollege.local` and **password** `ChangeMe123` → should work.

### Same backend (owner + org on one instance)

1. Set both `OWNER_DATABASE_URL` and `DATABASE_URL` (e.g. owner DB and nitin_crm on localhost).
2. Start backend once. Master panel uses owner DB; admin login with access key is validated **locally** against owner DB (no HTTP call to OWNER_VALIDATION_API_URL).
3. Use access key `NITIN-CRM-DEMO-002` on admin login → org “Test Institute” and admin `admin@testinstitute.local` created in **organization** DB; JWT returned.

### Request-access flow (optional)

1. From admin app, use “Request access” (if UI exists) with an email.
2. In master panel, open **Admin requests** → approve.
3. Confirm org and admin are created in org DB; login with that email and `ChangeMe123` works.

---

## 7. Database Connectivity Summary

| Component | Database used | When |
|-----------|----------------|------|
| Master setup / login | Owner DB if `OWNER_DATABASE_URL` set, else org DB | Always at startup |
| Master panel (requests, organizations, admins, usage) | **Organization DB** | `get_db()` |
| Master panel (tokens) | **Owner DB** | `get_owner_db_safe()` |
| Validate access key | **Owner DB** | `get_owner_db_safe()` |
| Admin login (access key) | Owner DB or owner API, then **org DB** for create/login | `_validate_access_key()` then `get_db()` |
| Admin login (email/password) | **Organization DB** | `get_db()` |
| All leads, payments, applications | **Organization DB** | `get_db()` |

---

## 8. Files Reference

- **Config:** `app/config.py` – `OWNER_DATABASE_URL`, `OWNER_VALIDATION_API_URL`, `DATABASE_URL`
- **Owner DB:** `app/owner_database.py`, `app/owner_models.py` (OwnerMasterUser, AccessToken)
- **Org DB:** `app/database.py`, `app/models.py`, `app/db_init.py`
- **Startup / seeds:** `app/main.py` – startup, `seed_predefined_tokens()`
- **Auth:** `app/auth.py` (hash, JWT), `app/auth_admin.py` (admin JWT)
- **Schemas:** `app/schemas.py` – AccessKeyLoginRequest, AdminLoginBody, AccessTokenCreate, etc.
- **Admin login UI:** `frontend/admin-app` – SuperAdminLogin, CounsellorLogin (access key field), AuthContext (login with access_key or email+password)
- **Master panel:** `frontend/master-panel` – Dashboard with Access tokens tab (list/create)
- **Tests:** `tests/test_access_key_workflow.py` – validate endpoint, admin login (access_key), health, config. Run: `pytest tests/test_access_key_workflow.py -v`
