# Security – Frontend and Confidential Data

This document describes how the project reduces the risk of confidential data or application logic being exposed via the browser, and what you must do to keep data safe.

---

## 0. API Keys / Secrets in Frontend (Verified)

**There is no path for API keys or secrets in the frontend.**

- **Environment variables (VITE_*):**  
  Only these are used and they are **not secrets**:
  - **Student app:** `VITE_API_URL` (backend URL), `VITE_USE_REAL_OTP` (optional, "true" to use real OTP API).
  - **Admin app:** `VITE_API_URL` only.
  - **Landing:** `VITE_API_URL`, `VITE_STUDENT_APP_URL` (student app link).

- **No `VITE_*` variable holds an API key, password, token, or secret.**  
  `.env.example` in each frontend only documents `VITE_API_URL` (and landing adds `VITE_STUDENT_APP_URL`). Do **not** add any key/secret as a `VITE_*` variable; it would be inlined at build time and visible in the browser.

- **PayU:**  
  The PayU merchant **key** used in the payment form is **returned by the backend** (`POST /api/payu/init`). The frontend does not store or hardcode it. The **merchant key and salt** are configured only on the backend (`app/config.py`: `PAYU_MERCHANT_KEY`, `PAYU_MERCHANT_SALT`); the salt is never sent to the client.

- **Backend secrets** (database URL, PayU salt, SMTP password, etc.) live in server-side env (e.g. `.env` in the backend root) and are **not** exposed to any frontend.

---

## 1. What We Do to Reduce Exposure

### Production builds (Landing, Student app, Admin app)

- **No source maps in production**  
  `build.sourcemap: false` in all Vite configs. Deployed assets do not include `.map` files, so the original source files and structure are not served to the browser.

- **Console and debugger removed in production**  
  For production builds (`vite build`), `esbuild.drop: ['console', 'debugger']` strips all `console.*` and `debugger` statements. This prevents:
  - Leaking user data or API responses via `console.log`
  - Easing reverse engineering via `debugger`

- **Minification**  
  Production builds are minified so the code is harder to read (though it can still be inspected).

- **No sensitive data in frontend code**  
  API base URL is the only config exposed via `VITE_*` env; no API keys, secrets, or passwords are in the frontend. All confidential data and business logic that must stay secret belong on the **backend** only.

---

## 2. Important Limitation

**Frontend code cannot be fully hidden.**  
Any JavaScript that runs in the browser is delivered to the client. Users can:

- View the **Sources** tab and see bundled/minified JS
- Inspect **Network** requests (URLs, headers, response bodies for APIs they can call)
- Use dev tools to inspect DOM and client-side state

So the goal is **not** to “hide” the frontend code, but to:

- Avoid leaking **confidential data** (no secrets in frontend, no logging of PII/API keys)
- Make **casual inspection** harder (no source maps, no console logs, minification)
- Keep **sensitive logic and data on the backend** (auth, permissions, DB access, secrets)

---

## 3. Your Responsibilities

- **Never put API keys, passwords, or tokens in frontend code or in `VITE_*` env vars.**  
  They are inlined at build time and are visible to anyone who can load the app.

- **Keep confidential data on the backend.**  
  Return only the data the current user is allowed to see; the frontend should not receive rows or fields that are not needed for the UI.

- **Use production builds for deployment.**  
  Run `npm run build` (or equivalent) for Landing, Student app, and Admin app, and serve the generated `dist/` output. Do not run dev servers in production.

- **Use HTTPS in production** so traffic (including API calls) is encrypted in transit.

---

## 4. Summary

| Measure | Purpose |
|--------|--------|
| No source maps in prod | Avoid exposing original source structure and names |
| Drop console/debugger in prod | Avoid leaking data and simplify reverse engineering |
| Minification | Make bundled code harder to read |
| No secrets in frontend | Prevent exposure of keys and credentials |
| Confidential data only on backend | Limit what can be seen even if someone inspects the app |

For deployment, always use **production builds** and serve them over **HTTPS**; treat the frontend as **untrusted** and keep all confidential data and secrets on the **backend**.
