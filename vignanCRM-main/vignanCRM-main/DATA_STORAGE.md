# NITIN CRM – What Is Stored and Updated in the Database

This document lists where each piece of information is **stored and updated** in PostgreSQL so you can verify that all data is persisted correctly.

**Automated setup:** The application creates the **database** (e.g. `nitin_crm`) and **all tables** automatically when the backend starts. No manual creation is required. See `app/db_init.py` (database) and the startup event in `app/main.py` (tables from `app/models.py`). Tables created from models: `leads`, `payments_all`, `payment_applications`, `personal_info`, `personal_address`, `secondary_education`, `inter_diploma`, `exam_schedule`, `step_cache`, `coupons`, `education_documents`, `otp_store`.

---

## 1. Leads (`leads` table)

| Source | When | What is stored/updated |
|--------|------|-------------------------|
| **Landing page** (Hero form) | User submits Register | `POST /post_oLead` → insert: `student_name`, `p_number`, `email`, `program`, `specialization`, `campus`, `application_status`, `call_status`, `lead_type='Online'` |
| **Student Registration** (`/register`) | User submits after OTP | Same `POST /post_oLead` → insert (same fields). Email/phone optional (at least one required). |
| **Admin Bulk Upload** | Super Admin uploads CSV/Excel | `POST /bulk_leads` → insert multiple rows with `lead_type='Offline'` |

**Read:** `GET /get_leads`, `GET /getlead/{id}` (admin). All create/read go through the database.

---

## 2. OTP (`otp_store` table)

| Source | When | What is stored/updated |
|--------|------|-------------------------|
| **Student Registration / Login** (email OTP) | User clicks “Send OTP” (email) | `POST /api/otp/send` with `type=email` → generate 6-digit code, **insert** row: `email`, `code`, `expires_at`. If SMTP configured, email is sent. |
| **Student Registration / Login** (phone OTP) | User clicks “Send OTP” (phone) | `POST /api/otp/send` with `type=phone` → **insert** row: `phone`, `code`, `expires_at`. (SMS not sent until provider is added.) |
| **Verify OTP** | User enters OTP and submits | `POST /api/otp/verify` → **read** row by email/phone, check code and expiry, then **delete** row on success. |

So: every OTP is **stored** on send and **removed** on successful verify. If SMTP is set, the same code is also sent to the user’s email.

---

## 3. Student phase / audit (`step_cache` table, step names `phase_*`)

| Source | When | What is stored/updated |
|--------|------|-------------------------|
| **Registration** | After lead created | `POST /api/student/phase` with `phase=registration` → **upsert** row: `step=phase_registration`, `session_id` (email or phone), `data` (JSON with email, phone, phase, timestamp). |
| **Login** | After OTP verified on login | Same with `phase=login`. |
| **Payment** | After payment success (PayU return) | Same with `phase=payment` (called from frontend after success). |
| **Application** | After application form submit | Same with `phase=application`. |

All phase events are **stored** in `step_cache` for audit.

---

## 4. Payment attempts and completions (`payment_applications` table)

| Source | When | What is stored/updated |
|--------|------|-------------------------|
| **PayU init** | User clicks payment method on `/payment` | `POST /api/payu/init` → **insert** row: `transaction_id`, `payment_status='attempted'`, `amount`, `email`, `phone`, `name`, `payment_method='PayU'`, `payment_data` (JSON). |
| **PayU callback** | PayU redirects to backend after payment | `GET /api/payu/callback?status=success|failure&txnid=...&hash=...` → **verify hash**, **update** same row: `payment_status='completed'` or `'failed'`, `payment_data` updated. |
| **PaymentProcess** (legacy/fallback) | If frontend records completion without PayU | `POST /api/payment-application/` with `paymentStatus: 'completed'` → **insert** or you can rely on PayU callback for updates. |

So: every PayU payment is **inserted** on init and **updated** on callback. All payment status is in the DB.

---

## 5. Application form step cache (`step_cache` table, step names from form)

| Source | When | What is stored/updated |
|--------|------|-------------------------|
| **Application form** | User saves a step | `POST /api/step/{step_name}/` → **upsert** by `session_id` + `step`: `data` (JSON) and `updated_at`. |
| **Application form** | Load saved data | `GET /api/step/cache/` → **read** all step_cache rows, return grouped by session. |

Application progress is **stored** and **updated** in the same table.

---

## 6. Quick check that data is in the DB

- **Leads:** Admin app → Leads: list and detail come from `get_leads` / `getlead/{id}` (DB).
- **OTP:** After “Send OTP” (email), query `otp_store` for that email – you should see one row until verify.
- **Phase:** Query `step_cache` where `step LIKE 'phase_%'` – you should see `phase_registration`, `phase_login`, `phase_payment`, `phase_application` for the same user (session_id = email or phone).
- **Payments:** After PayU flow, query `payment_applications` for the `transaction_id` – `payment_status` should be `completed` for success.
- **Application steps:** After saving a step in the application form, query `step_cache` for that `session_id` and step name.

---

## 7. Summary

| Data | Table | Insert | Update | Delete |
|------|--------|--------|--------|--------|
| Leads | `leads` | post_oLead, bulk_leads | — | — |
| OTP | `otp_store` | otp/send | — | otp/verify (on success) |
| Phase | `step_cache` | phase_registration, login, payment, application | same (upsert) | — |
| Payment | `payment_applications` | payu/init (attempted) | payu/callback (completed/failed) | — |
| App steps | `step_cache` | step post | step post (upsert) | — |

All of the above **store and update** in the database as described. Configure **SMTP** in `.env` so that OTP is also **sent** to the user’s email; without SMTP, OTP is still stored and can be verified (or use demo 123456 when no row exists, for testing only).
