# Admin & Telecaller (Counsellor) Panels – Data Tables Verification

This document confirms that **every submodule** in the admin and telecaller (counsellor) login panels receives the **correct API data** and that **backend response shapes** match **frontend expectations**.

---

## Submodules by role

| Route | Super Admin | Counsellor (Telecaller) | API(s) | Status |
|-------|-------------|-------------------------|--------|--------|
| `/dashboard` | ✅ | ✅ | `GET /api/admin/stats` | ✅ Verified |
| `/leads` | ✅ | ✅ (Assigned only) | `GET /api/admin/leads`, `GET /api/admin/team` | ✅ Verified |
| `/leads/:id` | ✅ | ✅ | `GET /getlead/:id`, `GET /api/admin/application-details`, `PATCH /api/leads/:id/contact` | ✅ Verified |
| `/all-applications` | ✅ | ✅ | `GET /api/admin/applications`, `GET /api/admin/application-details` | ✅ Verified |
| `/applications` | ✅ | ✅ | `GET /api/admin/applications` | ✅ Verified |
| `/payments` | ✅ | ✅ | `GET /api/admin/payments` | ✅ Verified |
| `/follow-ups` | — | ✅ | `GET /api/admin/follow-ups`, `POST`, `PATCH` | ✅ Verified |
| `/counsellors` | ✅ | — | `GET /api/admin/team?full=true` | ✅ Verified |
| `/upload`, `/upload-leads`, `/analytics` | ✅ | — | (Super Admin only) | ✅ N/A |

---

## 1. Dashboard

| Item | Backend returns | Frontend expects | Match |
|------|-----------------|-------------------|--------|
| **API** | `GET /api/admin/stats` | — | — |
| totalLeads | `totalLeads` (number) | `stats?.totalLeads` | ✅ |
| totalPaymentsCompleted | `totalPaymentsCompleted` (number) | `stats?.totalPaymentsCompleted` | ✅ |
| totalRevenue | `totalRevenue` (number) | `stats?.totalRevenue` | ✅ |
| pendingLeads | `pendingLeads` (number) | (derived) | ✅ |

**Scoping:** Org-scoped; Counsellor sees only assigned leads count. ✅

---

## 2. Leads (Student Registry / Assigned Students)

| Item | Backend returns | Frontend expects | Match |
|------|-----------------|-------------------|--------|
| **API** | `GET /api/admin/leads` | — | — |
| Row identity | `_id`, `id` | `lead._id`, `lead.id` | ✅ |
| studentName | `studentName` | `lead.studentName` | ✅ |
| pNumber | `pNumber` | `lead.pNumber` | ✅ |
| email | `email` | `lead.email` | ✅ |
| program, specialization, campus | ✓ | ✓ | ✅ |
| applicationStatus, callStatus, leadType | ✓ | ✓ | ✅ |
| paymentStatus | `paymentStatus` | `lead.paymentStatus` | ✅ |
| assignedTo | `assignedTo` (name) | `lead.assignedTo` | ✅ |
| assignedToId | `assignedToId` | `lead.assignedToId` (for dropdown) | ✅ |
| telecall_at, whatsapp_at, sms_at, email_at | ✓ | `lead[key]` | ✅ |

**Fix applied:** Payment status is now built only from **same-organization** `PaymentApplication` rows (`api_admin_leads` filters by `org_id`). ✅

**Team dropdown:** `GET /api/admin/team` → `{ id, name }[]`. Frontend uses for assign dropdown. ✅

---

## 3. Lead Details (`/leads/:id`)

| Item | Backend returns | Frontend expects | Match |
|------|-----------------|-------------------|--------|
| **API** | `GET /getlead/:id` (lead_to_dict + paymentStatus) | — | — |
| studentName, pNumber, email, program, etc. | ✓ | `LeadDetail` interface | ✅ |
| paymentStatus | `paymentStatus` | `lead.paymentStatus` | ✅ |

**Fix applied:** LeadDetails now uses **adminFetch** for `/getlead/:id` so requests are authenticated. ✅

---

## 4. Applications & All Applications

| Item | Backend returns | Frontend expects | Match |
|------|-----------------|-------------------|--------|
| **API** | `GET /api/admin/applications` | — | — |
| id | `id` (string) | `std.id`, `app.id` | ✅ |
| name | `name` | `std.name` | ✅ |
| email, phone | ✓ | `std.email`, `std.phone` | ✅ |
| campus, course, specialization | ✓ | ✓ | ✅ |
| status | `status` ("Success" / "Pending") | `std.status` | ✅ |
| assignedTo | `assignedTo` | `std.assignedTo`, `s.assignedTo` | ✅ |
| type | (AllApplications only) | `s.type` | ✅ |

**Scoping:** Org-scoped; Counsellor sees only assigned. ✅

---

## 5. Payments

| Item | Backend returns | Frontend expects | Match |
|------|-----------------|-------------------|--------|
| **API** | `GET /api/admin/payments` | — | — |
| id, _id, txid | ✓ | `p.id`, `p.txid`, `p._id` | ✅ |
| amount | number | `p.amount` | ✅ |
| first_name, last_name | ✓ (both PaymentApplication and legacy entries) | `p.first_name`, `p.last_name` (fallback: `firstName`, `lastName`) | ✅ |
| email | ✓ | `p.email` | ✅ |
| created_at | ISO string | `p.created_at` (formatDate) | ✅ |

**Fix applied:** Legacy entries from `payment_to_dict` are normalized in the admin payments response so every row includes `first_name` and `last_name` (from DB or from existing `firstName`/`lastName`). Frontend accepts both snake_case and camelCase for names. ✅

**Scoping:** Org-scoped (PaymentApplication filtered by org_id). Legacy entries appended to list; mixed list is acceptable. ✅

---

## 6. Counsellors (Super Admin only)

| Item | Backend returns | Frontend expects | Match |
|------|-----------------|-------------------|--------|
| **API** | `GET /api/admin/team?full=true` | — | — |
| id, name, email, role, is_active | ✓ | `TeamRow` | ✅ |

**Scoping:** Same organization only. ✅

---

## 7. Follow-ups (Counsellor / Super Admin)

| Item | Backend returns | Frontend expects | Match |
|------|-----------------|-------------------|--------|
| **API** | `GET /api/admin/follow-ups` | — | — |
| id, lead_id, student_name, email, phone | ✓ | `FollowUpRow` | ✅ |
| assigned_to, scheduled_at, completed_at | ✓ | ✓ | ✅ |
| notes, status | ✓ | ✓ | ✅ |

**Create:** `POST /api/admin/follow-ups` — body `lead_id`, `assigned_to`, `scheduled_at`, `notes`. ✅  
**Update:** `PATCH /api/admin/follow-ups/:id` — body `status`, `notes`. ✅  

**Scoping:** Org-scoped; Counsellor sees only own follow-ups. ✅

---

## 8. Analytics (Super Admin only)

Uses same **GET /api/admin/stats** as Dashboard. Same field mapping. ✅

---

## Response key conventions (DB vs API vs frontend)

- **Leads, Applications, application-details, getlead:** Backend returns **camelCase** (e.g. `studentName`, `pNumber`, `applicationStatus`, `assignedTo`, `assignedToId`). Frontend expects these. DB columns are snake_case; conversion is done in `lead_to_dict`, `_build_leads_response`, and application-details.
- **Payments:** Admin list returns **snake_case** (`first_name`, `last_name`, `created_at`) for all entries. Legacy entries are normalized so both PaymentApplication and legacy rows have `first_name`/`last_name`. Frontend accepts both snake_case and camelCase for names.
- **Follow-ups, team:** Backend uses **snake_case** (`student_name`, `scheduled_at`, `assigned_to`, etc.). Frontend uses the same.

---

## Summary of fixes applied

1. **Leads list payment status:** `api_admin_leads` now filters `PaymentApplication` by `organization_id` when building payment status, so only same-org payments are used.
2. **Lead Details:** Uses `adminFetch` for `GET /getlead/:id` so the request is authenticated and consistent with other admin pages.
3. **Payments list keys:** Legacy payment entries in `GET /api/admin/payments` now include `first_name` and `last_name` (normalized from DB or from `payment_to_dict`’s camelCase), so the Financial Ledger table shows student names for all rows. Frontend accepts both `first_name`/`last_name` and `firstName`/`lastName`.

All submodules in the admin and telecaller (counsellor) panels now receive the correct datatables from the backend, with response shapes matching frontend expectations and proper org/counsellor scoping.
