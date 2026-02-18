# Data fetch audit – all panels and submodules

This document confirms that **all record/list submodules** in every panel call the backend API and that the **backend reads from the database** (no hardcoded or mock data for lists).

---

## 1. Master panel (`frontend/master-panel`)

| Submodule / Tab | Frontend fetch | Backend route | DB source |
|-----------------|----------------|---------------|-----------|
| **Dashboard – Overview** | `GET /api/master/organizations` | `api_master_list_organizations` | ✅ `get_db` → `organizations` |
| | `GET /api/master/requests` | `api_master_list_requests` | ✅ `get_db` → `admin_requests` |
| | `GET /api/master/usage?limit=5` | `api_master_usage` | ✅ `get_db` → `usage_logs` |
| **Organizations** | `GET /api/master/organizations` | (same) | ✅ |
| | `POST /api/master/organizations` | `api_master_create_organization` | ✅ writes to `organizations` |
| | `PATCH /api/master/organizations/{id}` | `api_master_update_organization` | ✅ |
| | `DELETE /api/master/organizations/{id}` | `api_master_delete_organization` | ✅ |
| **Access requests** | `GET /api/master/requests` | (same) | ✅ |
| | `POST /api/master/requests/{id}/review` | `api_master_review_request` | ✅ reads/writes `admin_requests`, `organizations`, `admin_users` |
| **Manage admins** | `GET /api/master/admins` | `api_master_list_admins` | ✅ `get_db` → `admin_users` (+ org join) |
| | `POST /api/master/admins` | `api_master_create_admin` | ✅ |
| | `PATCH /api/master/admins/{id}` | `api_master_update_admin` | ✅ |
| | `DELETE /api/master/admins/{id}` | `api_master_delete_admin` | ✅ |
| **Access tokens** | `GET /api/master/tokens` | `api_master_list_tokens` | ✅ owner DB → `access_tokens` |
| | `POST /api/master/tokens` | `api_master_create_token` | ✅ owner DB |
| | `POST /api/master/tokens/{id}/send-email` | (send email) | ✅ |
| **Usage / Monitoring** | `GET /api/master/usage?limit=100` | `api_master_usage` | ✅ `get_db` → `usage_logs` |

All master-panel list and detail endpoints use the database (org DB or owner DB as designed).

---

## 2. Admin app (`frontend/admin-app`)

| Submodule / Page | Frontend fetch | Backend route | DB source |
|------------------|----------------|---------------|-----------|
| **Dashboard** | `GET /api/admin/stats` | `api_admin_stats` | ✅ `get_db` → leads, payments, counts |
| **Analytics** | `GET /api/admin/stats` | (same) | ✅ |
| **Leads** | `GET /api/admin/leads` | `api_admin_leads` | ✅ `get_db` → `leads` (+ payment status, assigned_to) |
| | `GET /api/admin/team` | `api_admin_team` | ✅ `get_db` → `admin_users` |
| | `GET /api/admin/application-details/?lead_id=` | `api_admin_application_details` | ✅ `get_db` → lead + personal_info |
| | `PATCH /api/leads/{id}/contact` | `api_lead_contact` | ✅ updates lead timestamps |
| | `POST /api/admin/assign` | `api_admin_assign_lead` | ✅ updates lead.assigned_to |
| **Lead details** | `GET /getlead/{id}` | `get_lead` | ✅ `get_db` → `leads` + payment status |
| | `GET /api/admin/application-details/?lead_id=` | (same) | ✅ |
| | `PATCH /api/leads/{id}/contact` | (same) | ✅ |
| **Applications** | `GET /api/admin/applications` | `api_admin_applications` | ✅ `get_db` → leads + payment_applications |
| **All applications** | `GET /api/admin/applications` | (same) | ✅ |
| | `GET /api/admin/application-details/?lead_id=` | (same) | ✅ |
| **Payments** | `GET /api/admin/payments` | `api_admin_payments` | ✅ `get_db` → PaymentApplication + payments_all |
| **Bulk upload leads** | `POST /bulk_leads` | `bulk_upload_leads` | ✅ `get_db` → inserts into `leads` (now uses `adminFetch` with auth) |
| **Counsellors** | `GET /api/admin/team?full=true` | `api_admin_list_team` | ✅ `get_db` → `admin_users` (email, role, is_active for table) |
| **Follow-ups** | `GET /api/admin/follow-ups` | `api_admin_follow_ups_list` | ✅ `get_db` → `follow_ups` (+ leads, admin_users join) |
| | `POST /api/admin/follow-ups` | `api_admin_follow_ups_create` | ✅ writes to `follow_ups` |
| | `PATCH /api/admin/follow-ups/{id}` | `api_admin_follow_ups_update` | ✅ updates `follow_ups` |

All admin-app record endpoints fetch or write to the database.  
**Fix applied:** Bulk upload now uses `adminFetch("/bulk_leads", …)` so the request includes the Bearer token; backend requires `get_current_admin`.

---

## 3. Student app (`frontend/student-app`)

| Submodule / Page | Frontend fetch | Backend route | DB source |
|------------------|----------------|---------------|-----------|
| **Registration** | `POST /api/student/register` | `api_student_register` | ✅ `get_db` → inserts `leads` |
| **Login** | `GET /api/register/details/?phone= or email=` | `api_register_details` | ✅ `get_db` → leads (+ personal_info, payment status) |
| | `POST /api/student/login` | `api_student_login` | ✅ `get_db` → leads (password check) |
| **Application form** | `GET /api/register/details/?phone=` | (same) | ✅ |
| | `GET /api/student/payment-status/?...` | `api_student_payment_status` | ✅ `get_db` → payment_applications / leads |
| | `POST /api/step/{step}/` | (step cache) | ✅ step_cache / DB |
| | `GET /api/step/cache/` | get cached steps | ✅ |
| | `POST /api/payu/init` | PayU init | ✅ DB for order/amount |
| | `POST /api/application/submit` | `api_application_submit` | ✅ leads, personal_info, address, education, exam, payment_applications |
| **Application preview** | `GET /api/applications/?email=` | `api_applications_get` | ✅ `get_db` → payment_applications (completed) |
| **Payment** | `GET /api/student/payment-status/?...` | (same) | ✅ |
| | `GET /api/payments/?transactionId=` | get payment by txn | ✅ |
| | `GET /api/admin/coupons` | `api_admin_coupons` | ✅ `get_db` → coupons |
| | `POST /api/payment/test-complete` | test complete | ✅ |
| | `POST /api/payu/init` | (same) | ✅ |
| **Payment process** | `GET /api/payments/?transactionId=` | (same) | ✅ |
| | `POST /api/payment-application/` | `api_payment_application` | ✅ inserts/updates payment_applications |
| **OTP / forgot password** | `POST /api/otp/send`, `POST /api/otp/verify` | otp endpoints | ✅ otp_store / DB |
| **Phase tracking** | `POST /api/student/phase` | `api_student_phase` | ✅ DB |

All student-app flows that display or submit records use the database.

---

## Summary

- **Master panel:** All list/detail endpoints (organizations, requests, admins, tokens, usage) use the DB (org or owner as designed).
- **Admin app:** All list/detail endpoints (stats, leads, team, applications, application-details, payments, bulk_leads) use the DB. Bulk upload now sends auth via `adminFetch`.
- **Student app:** Registration, login, application form, payment status, applications list, payments, and OTP/phase all use the DB.

**Code change made:**  
- `LeadUpload.tsx` now uses `adminFetch("/bulk_leads", { method: "POST", body: formData })` so the backend receives the admin Bearer token.  
- `api.ts`: when `body` is `FormData`, `adminFetch` no longer sets `Content-Type: application/json`, so the browser can set `multipart/form-data` with boundary.

No submodules were found that display records from hardcoded or mock data; all listed above fetch from or write to the database via the backend.
