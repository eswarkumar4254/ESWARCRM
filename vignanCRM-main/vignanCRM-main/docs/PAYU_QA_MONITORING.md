# PayU Payment QA Monitoring – End-to-End Validation

This document defines the PayU payment flow steps, failure capture fields, and structured log format for QA monitoring and root-cause analysis.

---

## Flow Steps (Trace Every Payment Attempt)

| Step | Name | Description | Where validated |
|------|------|-------------|-----------------|
| 1 | **Checkout initiation** | Amount, txnid, productinfo, firstname, email, phone; surl/furl | Backend `/api/payu/init` |
| 2 | **Hash generation & request payload** | Request hash (key\|txnid\|amount\|productinfo\|firstname\|email\|\|\|\|\|\|SALT); payload correctness | Backend `/api/payu/init` |
| 3 | **Request submission to PayU** | Frontend form POST to PayU URL; params sent | Browser → PayU (client-side) |
| 4 | **User authentication** | OTP / bank / UPI / card verification on PayU page | PayU gateway (out of our control) |
| 5 | **PayU response capture** | success / failure / pending; gateway response | Backend `/api/payu/callback` (query params) |
| 6 | **Response hash verification** | PayU hash vs expected (SALT\|status\|\|\|\|\|\|udf5..udf1\|email\|firstname\|productinfo\|amount\|txnid\|KEY) | Backend `/api/payu/callback` |
| 7 | **Callback / webhook handling** | Redirect to frontend with txnid, status, message | Backend `/api/payu/callback` |
| 8 | **Database transaction update** | PaymentApplication.payment_status = completed/failed; payment_data updated | Backend `/api/payu/callback` |
| 9 | **Notification & confirmation** | User sees success/failure on frontend; optional email/SMS | Frontend `/payment-process` |

---

## Failure Capture (When a Step Fails)

For every failure, capture:

| Field | Description |
|-------|-------------|
| **PayU error code** | `error_Message` or PayU-specific code from callback params |
| **PayU error message** | Human-readable message from gateway |
| **Gateway response payload** | Full callback query string or JSON (sanitise PII in logs) |
| **Step at which failure occurred** | One of steps 1–9 |
| **Possible root cause** | See table below |

### Common Root Causes

| Root cause | Step(s) | Recommended fix |
|------------|--------|-----------------|
| Hash mismatch (request) | 2 | Verify MERCHANT_KEY and SALT; ensure amount/productinfo/firstname/email match exactly (encoding, trim). |
| Hash mismatch (response) | 6 | Verify response hash formula (SALT\|status\|…\|KEY); ensure PayU sends same amount/email/firstname/productinfo. |
| Invalid parameters | 1 | Validate phone (10 digits), email format, amount > 0; reject placeholder phone. |
| Duplicate payment | 1 | One completed payment per phone; return clear message to user. |
| Missing txnid in callback | 5, 7 | PayU did not send txnid; check gateway config (surl/furl). |
| Timeout / user drop-off | 3, 4 | User closed PayU page; no callback. Improve messaging; optional async status check. |
| Bank decline / insufficient funds | 4 | User action; show PayU message; allow retry. |
| Callback failure / DB not updated | 7, 8 | Check callback URL reachable by PayU; idempotency; retry or manual reconcile. |
| CORS / network (init) | 3 | Ensure CORS allows frontend origin; check API_BASE_URL and PAYU_PAYMENT_URL. |

---

## Structured Log Format

Every payment attempt must produce log entries with the following structure.

### Single log entry (per step or per failure)

```json
{
  "transaction_id": "TXN1739...",
  "step": "CHECKOUT_INIT",
  "step_index": 1,
  "status": "Pass",
  "error_code": null,
  "error_reason": null,
  "recommended_fix": null,
  "timestamp_utc": "2026-02-17T06:45:00.000Z",
  "payload_summary": { "amount": 1200, "productinfo": "VSAT Application Fee" }
}
```

On failure:

```json
{
  "transaction_id": "TXN1739...",
  "step": "CALLBACK_RESPONSE_HASH",
  "step_index": 6,
  "status": "Fail",
  "error_code": "hash_mismatch",
  "error_reason": "PayU response hash did not match expected; possible tampering or wrong SALT.",
  "recommended_fix": "Verify MERCHANT_SALT and response hash formula; ensure no proxy modifies query params.",
  "timestamp_utc": "2026-02-17T06:46:00.000Z",
  "gateway_response_summary": { "status": "success", "txnid": "TXN1739..." }
}
```

### Field definitions

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| **transaction_id** | string | Yes | Our txnid (e.g. TXN1739...) or "unknown" if init failed before txnid. |
| **step** | string | Yes | Step name (e.g. CHECKOUT_INIT, HASH_GENERATION, REQUEST_TO_PAYU, USER_AUTH, PAYU_RESPONSE_CAPTURE, CALLBACK_RESPONSE_HASH, CALLBACK_REDIRECT, DB_UPDATE, NOTIFICATION). |
| **step_index** | int | Yes | 1–9. |
| **status** | string | Yes | `Pass` or `Fail`. |
| **error_code** | string | No | PayU error code or our internal code (e.g. hash_mismatch, missing_txnid). |
| **error_reason** | string | No | Short human-readable reason. |
| **recommended_fix** | string | No | One-line fix suggestion. |
| **timestamp_utc** | string | Yes | ISO 8601 UTC. |
| **payload_summary** | object | No | Sanitised init payload (no full PII). |
| **gateway_response_summary** | object | No | Sanitised callback params (for debugging). |

---

## Step-to-log mapping (backend)

| Step | Logged at | Status Pass when |
|------|-----------|-------------------|
| 1 – Checkout initiation | `/api/payu/init` success | Params valid; txnid generated; DB row created (attempted). |
| 2 – Hash & payload | `/api/payu/init` success | Hash computed; response returned. |
| 3 – Request to PayU | Not logged server-side (browser POST). | N/A (optional: frontend analytics). |
| 4 – User auth | Not logged server-side. | N/A (PayU). |
| 5 – PayU response capture | `/api/payu/callback` entry | Callback invoked with txnid, status, hash. |
| 6 – Response hash | `/api/payu/callback` | Hash verified OK; else Fail + recommended_fix. |
| 7 – Callback redirect | `/api/payu/callback` success | Redirect URL built and returned. |
| 8 – DB update | `/api/payu/callback` success | PaymentApplication updated to completed/failed. |
| 9 – Notification | Frontend | User lands on payment-process with status. |

---

## Example: Full pass log (init + callback)

```json
[
  { "transaction_id": "TXN173912345678901", "step": "CHECKOUT_INIT", "step_index": 1, "status": "Pass", "error_code": null, "error_reason": null, "recommended_fix": null, "timestamp_utc": "2026-02-17T06:45:00.000Z", "payload_summary": { "amount": 1200, "productinfo": "VSAT Application Fee" } },
  { "transaction_id": "TXN173912345678901", "step": "HASH_GENERATION", "step_index": 2, "status": "Pass", "error_code": null, "error_reason": null, "recommended_fix": null, "timestamp_utc": "2026-02-17T06:45:00.000Z" },
  { "transaction_id": "TXN173912345678901", "step": "PAYU_RESPONSE_CAPTURE", "step_index": 5, "status": "Pass", "error_code": null, "error_reason": null, "recommended_fix": null, "timestamp_utc": "2026-02-17T06:46:00.000Z", "gateway_response_summary": { "status": "success" } },
  { "transaction_id": "TXN173912345678901", "step": "CALLBACK_RESPONSE_HASH", "step_index": 6, "status": "Pass", "error_code": null, "error_reason": null, "recommended_fix": null, "timestamp_utc": "2026-02-17T06:46:00.000Z" },
  { "transaction_id": "TXN173912345678901", "step": "CALLBACK_REDIRECT", "step_index": 7, "status": "Pass", "error_code": null, "error_reason": null, "recommended_fix": null, "timestamp_utc": "2026-02-17T06:46:00.000Z" },
  { "transaction_id": "TXN173912345678901", "step": "DB_UPDATE", "step_index": 8, "status": "Pass", "error_code": null, "error_reason": null, "recommended_fix": null, "timestamp_utc": "2026-02-17T06:46:00.000Z" }
]
```

---

## Example: Failure at response hash (step 6)

```json
{
  "transaction_id": "TXN173912345678901",
  "step": "CALLBACK_RESPONSE_HASH",
  "step_index": 6,
  "status": "Fail",
  "error_code": "hash_mismatch",
  "error_reason": "PayU response hash did not match expected; possible tampering or wrong SALT.",
  "recommended_fix": "Verify MERCHANT_SALT and response hash formula; ensure no proxy modifies query params.",
  "timestamp_utc": "2026-02-17T06:46:00.000Z",
  "gateway_response_summary": { "status": "success", "txnid": "TXN173912345678901" }
}
```

---

## Usage

- **Backend**: Use `app.payment_qa` to log each step (init and callback). Logs go to Python `logging` and can be aggregated by your log pipeline.
- **QA / Support**: Search logs by `transaction_id` or `step` and `status=Fail` to get error_code, error_reason, and recommended_fix for debugging.

---

## How to test

### 1. Run unit tests (payment_qa module)

From the backend root (`vignanCRM-main/vignanCRM-main`):

```bash
pytest tests/test_payment_qa.py -v
```

This checks that each log helper produces the correct JSON structure (transaction_id, step, step_index, status, error_code, error_reason, recommended_fix).

### 2. See QA logs while the app is running

Start the backend:

```bash
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Then trigger payment flows and watch the console for lines starting with `PAYU_QA`:

- **Init success**: Call `POST /api/payu/init` with valid body (amount, firstname, email, phone, productinfo). You should see two lines: `CHECKOUT_INIT` Pass and `HASH_GENERATION` Pass.
- **Init failure**: Call `POST /api/payu/init` with invalid phone (e.g. `"phone": "9999999999"`) or invalid email. You should see one line: `CHECKOUT_INIT` Fail with `error_code` and `recommended_fix`.
- **Test payment (no PayU)**: From the student app use “Test payment link”. No PayU callback is involved, so only init-style logs appear if you had called payu/init; the test-complete endpoint does not use payment_qa.
- **Callback (simulated)**: After a real PayU attempt, PayU redirects to `/api/payu/callback?status=success&txnid=...&amount=...&productinfo=...&firstname=...&email=...&hash=...`. You can simulate a **missing txnid** with: `GET /api/payu/callback?status=success` (no txnid). You should see `PAYU_RESPONSE_CAPTURE` Fail with `missing_txnid`.

### 3. Example: curl to trigger init and see QA logs

```bash
# Success (use a valid 10-digit phone and email; ensure no completed payment for that phone in DB)
curl -s -X POST http://localhost:8000/api/payu/init \
  -H "Content-Type: application/json" \
  -d "{\"amount\":1200,\"firstname\":\"Test\",\"email\":\"test@example.com\",\"phone\":\"9876543210\",\"productinfo\":\"VSAT Fee\"}"

# Failure (invalid phone) – check server console for PAYU_QA Fail
curl -s -X POST http://localhost:8000/api/payu/init \
  -H "Content-Type: application/json" \
  -d "{\"amount\":1200,\"firstname\":\"Test\",\"email\":\"test@example.com\",\"phone\":\"9999999999\",\"productinfo\":\"VSAT Fee\"}"
```
