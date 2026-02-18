# NITIN CRM – Roles and Responsibilities

This document explains **who does what** in the CRM and which **panel** each role uses.

---

## 1. Master (CRM Owner)

| Item | Detail |
|------|--------|
| **Panel** | **Master Panel** (e.g. `http://localhost:5178`) |
| **Database** | `MasterUser` (owner DB if `OWNER_DATABASE_URL` is set, else org DB) |
| **Login** | `/login` with email + password. First-time setup via `/setup`. |

**Responsibilities**

- Create the first master account (one-time setup).
- **Approve or reject** admin access requests (organizations that requested access).
- **Manage organizations**: create, update, delete; view list.
- **Manage admin users** per organization: create, update, delete; set role (SUPER_ADMIN / COUNSELLOR) and password.
- **Access tokens**: create tokens, share with organizations; optionally send token by email. Organizations use a token to get initial admin access.
- **Usage logs**: view admin/master feature usage for monitoring.

**What Master does NOT do**

- Does not handle leads or students directly.
- Does not work in the Admin Panel or Student App.

---

## 2. Super Admin (Organization Admin)

| Item | Detail |
|------|--------|
| **Panel** | **Admin Panel** (e.g. `http://localhost:5174`) |
| **Database** | `AdminUser` with `role = 'SUPER_ADMIN'`; belongs to an `Organization`. |
| **Login** | `/login/superadmin` (or `/login`) with email + password, or with **access key** (token from Master). |

**Responsibilities**

- **Dashboard**: view lead/payment/revenue stats.
- **Leads**: view all leads; assign leads to counsellors; update contact timestamps (telecall/whatsapp/sms/email).
- **Applications**: view All Applications and Online Applications; download PDF per record.
- **Payments**: view all payments (completed and legacy).
- **Upload offline applications** (Excel/CSV).
- **Upload leads** (bulk Excel/CSV).
- **Team**: see list of admins (same organization) for assignment dropdown.

**Scope**

- Access restricted to **organization-specific data** only (`organization_id` filtering on all leads, applications, payments).
- Full operational control within the organization; assignment is to counsellors in the same organization.

---

## 3. Counsellor / Telecaller

| Item | Detail |
|------|--------|
| **Panel** | **Admin Panel** (same app as Super Admin, `http://localhost:5174`) |
| **Database** | `AdminUser` with `role = 'COUNSELLOR'`. |
| **Login** | `/login/counsellor` (or `/login`) with email + password. |

**Responsibilities**

- **Dashboard**: view stats (same data as Super Admin in current design).
- **Leads**: view leads; assign or update contact timestamps (when permitted by backend).
- **Applications**: view All Applications and Online Applications; download PDF per record.
- **Payments**: view payments.

**Restrictions (vs Super Admin)**

- **Cannot** upload offline applications.
- **Cannot** upload leads (bulk).

**Scope**

- **Assigned students only**: backend filters leads and applications by `assigned_to` and `organization_id`. Counsellor cannot assign; Super Admin only. (No “only my assigned” filter in the default setup).

---

## 4. Student (Applicant / Lead)

| Item | Detail |
|------|--------|
| **Panel** | **Student App** (e.g. `http://localhost:5175`) |
| **Database** | Stored as **Lead** (and optionally `PersonalInfo`, `PaymentApplication`, etc.). Not an admin user. |
| **Login** | `/login` with phone (OTP) or email+password after registration. |

**Responsibilities**

- **Register**: provide name, email, phone, campus, program, etc. (creates/updates a Lead).
- **Login**: OTP (phone/email) or password (if set during registration).
- **Payment**: complete payment (e.g. PayU); return to app and see success.
- **Application**: fill and submit application form (personal, address, education, exam, etc.); download application as PDF after submit.

**What Student does NOT do**

- Does not access Admin Panel or Master Panel.
- Does not manage other users or organizations.

---

## Role Summary Table

| Role           | Panel        | Main actions |
|----------------|-------------|--------------|
| **Master**     | Master Panel | Setup, approve requests, manage orgs, manage admins, tokens, usage |
| **Super Admin**| Admin Panel | Dashboard, leads, applications, payments, uploads, team |
| **Counsellor** | Admin Panel | Dashboard, leads, applications, payments (no uploads) |
| **Student**    | Student App | Register, login, pay, submit application, download PDF |

---

## Backend role values

- **JWT / API**  
  - Master: `role = "master"`.  
  - Admin (both types): `role = "admin"`; the **user object** from DB has `role = "SUPER_ADMIN"` or `"COUNSELLOR"`.  
- **Database**  
  - `AdminUser.role`: `"SUPER_ADMIN"` | `"COUNSELLOR"`.  
  - No “LEAD” role in DB; “Lead” is the **student/applicant** entity. In the Admin UI, “telecaller” = Counsellor (`COUNSELLOR`).

---

## Multi-tenant data governance (implemented)

- **All operational records** include `organization_id`:
  - **Leads** (students/prospects): `leads.organization_id` → `organizations.id`
  - **PaymentApplication**: `payment_applications.organization_id` → `organizations.id`
- **All admin queries** filter by `admin.organization_id` (leads, applications, payments, stats).
- **Counsellor** additionally sees only rows where `assigned_to == admin.id`.
- **Assignment**: `Lead.assigned_to` and `PaymentApplication.assigned_to` → `AdminUser.id`; assignee must be in the same organization.
- **Organizations** have subscription fields: `subscription_status` (active | expired | trial), `subscription_plan`, `subscription_expires_at`. Organization access can be gated by subscription (Master controls lifecycle).

## Default organization for student registration

- Student self-registration (no org context) uses a **default organization**: set `DEFAULT_ORGANIZATION_ID` in `.env`, or the first organization in the DB is used. New leads and payments created from the student app are tied to this default org.
