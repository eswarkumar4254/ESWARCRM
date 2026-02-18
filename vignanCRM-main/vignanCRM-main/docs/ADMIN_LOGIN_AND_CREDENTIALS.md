# Admin Panel Login & Credentials

The admin panel has **two ways** to log in. There are **no built-in default email/password**; you create access either via **Access key** or via **Master panel**.

---

## Option 1: Access key (quickest if owner DB is configured)

1. **Backend** must have **`OWNER_DATABASE_URL`** set in `.env` (so access tokens exist).
2. On **admin login**, use the **“Access key (from CRM provider)”** field.
3. Enter one of the **predefined keys** (seeded at startup when owner DB is used):
   - **`NITIN-CRM-DEMO-001`** → org: "Demo College", admin email: **admin@democollege.local**
   - **`NITIN-CRM-DEMO-002`** → org: "Test Institute", admin email: **admin@testinstitute.local**
   - **`NITIN-CRM-DEMO-003`** → org: "Sample Organization", admin email: **admin@sampleorg.local**
4. First time you use a key, the backend **creates** that org and an admin user.  
   **Password for that auto-created admin:** **`ChangeMe123`**
5. After first login with the key, you can use **email + password** next time:
   - **Email:** the one from the key (e.g. `admin@democollege.local`)
   - **Password:** **`ChangeMe123`** (change via “Forgot password” if needed).

---

## Option 2: Email + password (admin created from Master panel)

1. Log in to the **Master panel** (separate app; master user created via `POST /api/master/setup`).
2. Create an **Organization** (if needed).
3. Create an **Admin** user: **Manage Admins** → Add admin with **email** and **password**.
4. In the **admin panel**, log in with that **email** and **password** (no access key).

---

## If you can’t log in

- **“Invalid or expired access key”**  
  - Owner DB not configured: set **`OWNER_DATABASE_URL`** in `.env` and restart backend so tokens are seeded.  
  - Or key was already used and you must use **email + password** (e.g. `admin@democollege.local` / `ChangeMe123`).
- **“Invalid email or password”**  
  - No admin exists for that email. Create one from the **Master panel** (Manage Admins), or use an **access key** once to auto-create the admin, then use email + **`ChangeMe123`**.
- **No Master panel / no owner DB**  
  - Use **access key** login only if you have another way to create access tokens. Otherwise, set up **OWNER_DATABASE_URL** and use the predefined keys above.

---

## Summary: credentials to try first

| Login method   | Value |
|----------------|--------|
| **Access key** | `NITIN-CRM-DEMO-001` (requires OWNER_DATABASE_URL set) |
| **Email** (after using key once) | `admin@democollege.local` |
| **Password** (auto-created admin) | `ChangeMe123` |

Coupon creation is saved in the database; after a successful create the list refetches and new coupons appear. If they don’t, check that you’re logged in as **SUPER_ADMIN** and that the request returns 200 (no 401/403).
