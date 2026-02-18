# NITIN CRM – Testing Tutorial (Real-Time Data)

This tutorial walks you through running the **complete project** and testing **every panel** with **real-time validated credentials**. Data entered here is stored in the database and flows from the landing/student registration through to admin and master panels.

---

## 1. Prerequisites

- **Python 3.10+** (backend)
- **Node.js 18+** (frontends)
- **PostgreSQL** (running; empty database for a clean test)
- **.env** at project root (see Section 2)

---

## 2. Environment for Local Testing

Create or copy `.env` in the project root (`vignanCRM-main/vignanCRM-main/`):

```env
# Database – use one PostgreSQL database for all (master + org in same DB for simple test)
DATABASE_URL=postgresql+asyncpg://postgres:YOUR_PASSWORD@localhost:5432/nitin_crm
DATABASE_URL_SYNC=postgresql://postgres:YOUR_PASSWORD@localhost:5432/nitin_crm

# Server
API_HOST=0.0.0.0
API_PORT=8000
DEBUG=false

# CORS – include all frontend origins (adjust ports if you use different ones)
CORS_ORIGINS=http://localhost:5174,http://localhost:5175,http://localhost:5176,http://localhost:5178,http://127.0.0.1:5174,http://127.0.0.1:5175,http://127.0.0.1:5176,http://127.0.0.1:5178

# JWT – use a strong secret in production; for testing any non-empty value is fine
JWT_SECRET=test-secret-change-in-production

# API URLs (backend and student app – for PayU callback and redirects)
API_BASE_URL=http://localhost:8000
STUDENT_APP_URL=http://localhost:5175
FRONTEND_PAYMENT_RETURN_URL=http://localhost:5175/payment-process
```

**Optional (for access-key admin login):** To test admin login with an **access key**, set an owner database and run the same backend; master can then create tokens. For the flow below we use **email + password** admin login (request access → master approve → login with default password).

---

## 3. How to Run the Project

Run **four** processes (four terminals). Use the same project root: `vignanCRM-main/vignanCRM-main/`.

### Terminal 1 – Backend

```bash
cd vignanCRM-main/vignanCRM-main
pip install -r requirements.txt
python run.py
```

Backend runs at **http://localhost:8000**. Check: open http://localhost:8000 → should see `{"message":"Backend running","status":"ok"}`.

### Terminal 2 – Student App (Landing + Login + Payment + Application)

```bash
cd vignanCRM-main/vignanCRM-main/frontend/student-app
npm install
npm run dev
```

Student app runs at **http://localhost:5175** (or next free port). This is your “landing” flow: Registration and Login.

### Terminal 3 – Admin App

```bash
cd vignanCRM-main/vignanCRM-main/frontend/admin-app
npm install
npm run dev
```

Admin app runs at **http://localhost:5174** (or next free port).

### Terminal 4 – Master Panel

```bash
cd vignanCRM-main/vignanCRM-main/frontend/master-panel
npm install
npm run dev
```

Master panel runs at **http://localhost:5178** (or next free port; check terminal output).

---

## 4. Test Credentials (Copy-Paste)

Use these **real-time style** values so that data is consistent across panels and stored in the DB.

### 4.1 Master Panel (one-time setup + login)

| Field    | Value |
|----------|--------|
| **Setup (first time only)** | |
| Email    | `master@nitincrm.test` |
| Password | `MasterPass@123` |
| **Login (after setup)** | Same email and password. |

---

### 4.2 Admin Panel – Request Access then Login

**Step A – Request access (from Admin app)**  
Open **http://localhost:5174** → click **Request access** (or go to `/request-access`).

| Field               | Value |
|---------------------|--------|
| Organization name   | `Vignan University Testing` |
| Official email      | `admin@vignan.test` |

Submit. Message: “Request submitted…”.

**Step B – Master approves**  
Open **http://localhost:5178** → Login with master credentials → **Admin requests** tab → find request for `admin@vignan.test` → **Approve**.

**Step C – Admin login**  
Open **http://localhost:5174** → **Super Admin** or **Counsellor** login:

| Field    | Value |
|----------|--------|
| Email    | `admin@vignan.test` |
| Password | `ChangeMe123` |

*(Default password set when master approves the request.)*

---

### 4.3 Student (Landing) – Registration

Open **http://localhost:5175/register**.

| Field           | Value |
|-----------------|--------|
| Full name       | `Rahul Kumar` |
| Email           | `rahul.kumar.vignan@gmail.com` |
| Phone           | `9876543210` |
| Campus          | `Guntur (Main)` (select from dropdown) |
| Program         | `B.Tech` (select) |
| Specialization  | `CSE (Computer Science and Engineering)` (select) |
| Password        | `Student@123` (optional but recommended) |
| Confirm password| `Student@123` |

- Choose **Mobile OTP** or **Email OTP**.
- Click **Send OTP**; in the modal enter: **`123456`** (demo OTP).
- Click **Verify OTP**, then **Register Now**.

Use a **unique email and phone** each run if you re-test registration (backend enforces uniqueness).

---

### 4.4 Student – Login

Open **http://localhost:5175/login**.

**Option A – OTP**

| Field   | Value |
|---------|--------|
| Mobile  | `9876543210` (or use Email and enter the same email as registration) |
| OTP     | `123456` |

Click **Send OTP** → enter **123456** → **Verify & Login**.

**Option B – Password**

| Field   | Value |
|---------|--------|
| Email or mobile | `rahul.kumar.vignan@gmail.com` or `9876543210` |
| Password       | `Student@123` |

---

### 4.5 Student – Payment (Test payment, no gateway)

After login you are on **Payment** page.

- Click **Test payment** (or “Test payment link”).
- Backend creates a completed payment for the logged-in user’s phone/email.
- You are marked as paid and can proceed to **Application**.

*(For real PayU: use **Proceed to payment gateway**; ensure PayU keys and callback URL are set in .env.)*

---

### 4.6 Student – Application form

After payment success, go to **Application**.

- **Personal:** First name, Last name, DOB, Gender, Email, Phone, Category, Parent phone (use real-looking values; email/phone can match registration).
- **Address:** Street, City, State, Pincode, Country.
- **Education:** SSC, Board, Marks, Year; Inter/Diploma details as required.
- **Exam schedule:** Date, Time if shown.

**Sample values:**

| Section   | Field example   | Value example        |
|-----------|------------------|----------------------|
| Personal  | First name       | Rahul                |
|           | Last name        | Kumar                |
|           | Email            | rahul.kumar.vignan@gmail.com |
|           | Phone            | 9876543210          |
|           | Parent phone     | 9123456789           |
| Address   | Street           | 123 MG Road          |
|           | City             | Guntur               |
|           | State            | Andhra Pradesh       |
|           | Pincode          | 522001               |
|           | Country          | India                |
| Education | SSC school       | XYZ High School      |
|           | Board            | State                |
|           | Inter college    | ABC Junior College   |

Submit the form. You should see success and redirect to **Dashboard**.

---

### 4.7 Admin – View leads and communicate

- Login to Admin: **http://localhost:5174** with `admin@vignan.test` / `ChangeMe123`.
- Open **Leads**. The student you registered (**Rahul Kumar**, `9876543210`) should appear.
- Click **Communicate** icons (Telecall, WhatsApp, SMS, Email) to record contact and open the channel (tel/wa.me/sms/mailto).
- Click **View Details** on the lead to open **Lead details** and use the **Communicate (follow-up)** section again.
- Open **Applications** and **Payments** to see the submitted application and payment.

---

## 5. End-to-End Flow Summary

1. **Start:** Backend → Student app → Admin app → Master panel.
2. **Master:** One-time **Setup** with master credentials → then **Login**.
3. **Admin:** **Request access** with org name + official email → **Master approves** → **Admin login** with that email and `ChangeMe123`.
4. **Student:** **Register** at `/register` (name, email, phone, campus, program, specialization, OTP **123456**) → **Login** (OTP **123456** or password) → **Payment** (Test payment) → **Application** (fill and submit).
5. **Admin:** **Leads** → see new lead → **Communicate** icons and **Lead details** → **Applications** / **Payments** to verify data.

---

## 6. OTP and Test Payment Notes

- **OTP:** When SMTP is not configured, backend accepts demo code **123456** for any email/phone. Use **123456** in both Registration and Login OTP modals. You can use **Resend OTP** (60s cooldown).
- **Test payment:** Does not use PayU. It creates a completed payment record for the user’s phone/email so you can test the full flow without gateway config.
- **PayU (real):** Set `PAYU_MERCHANT_KEY`, `PAYU_MERCHANT_SALT`, `PAYU_PAYMENT_URL`, and ensure `API_BASE_URL` and `FRONTEND_PAYMENT_RETURN_URL` are correct for your environment.

---

## 7. Credentials Quick Reference (single block)

```
# Master (first-time setup then login)
master@nitincrm.test / MasterPass@123

# Admin (after request access + master approval)
admin@vignan.test / ChangeMe123

# Student (register first at /register, then login)
rahul.kumar.vignan@gmail.com / 9876543210 / Student@123
OTP (demo): 123456

# URLs
Backend:    http://localhost:8000
Student:    http://localhost:5175  → /register, /login, /payment, /application
Admin:      http://localhost:5174  → /login, /request-access, /leads, /dashboard
Master:     http://localhost:5178  → /setup, /login, /dashboard
```

Store or share this block for testers so they know exactly which credentials to use and where each panel runs. All values above are validated by the application and result in real-time data stored in the CRM database.
