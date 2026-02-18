# Database Keys: Primary Keys, Unique Keys, and Foreign Keys

This document lists for each table: **PK** (primary key), **unique** constraints, and **FK** (foreign keys) to maintain correct information and avoid duplicate records.

---

## CRM database (main app)

### leads
| Column / Constraint | Type | Notes |
|---------------------|------|--------|
| **id** | PK | Auto-increment; surrogate key. |
| **p_number** | UNIQUE, NOT NULL, index | 10-digit phone; one lead per phone. |
| **email** | UNIQUE, NOT NULL, index | One lead per email. |

**Note:** If the table already has duplicate `email` or `p_number`, add unique constraints only after cleaning duplicates (e.g. keep one row per email/phone).

---

### payment_applications
| Column / Constraint | Type | Notes |
|---------------------|------|--------|
| **id** | PK | Auto-increment. |
| **transaction_id** | UNIQUE, NOT NULL, index | Payment gateway transaction ID; no duplicate transactions. |
| phone, email, name | — | Bound to transaction; one completed payment per phone enforced in API. |

No FK; standalone payment records.

---

### payments_all
| Column / Constraint | Type | Notes |
|---------------------|------|--------|
| **id** | PK | Auto-increment. |
| **txid** | UNIQUE, NOT NULL | Legacy PayU transaction id. |

---

### personal_info
| Column / Constraint | Type | Notes |
|---------------------|------|--------|
| **id** | PK | Auto-increment. |
| first_name, last_name, student_ph, parent_ph | NOT NULL | Essential; no unique at DB level (multiple rows per student possible if design allows). |

No FK to leads; link by application/session if needed.

---

### personal_address (PermanentAddress)
| Column / Constraint | Type | Notes |
|---------------------|------|--------|
| **id** | PK | Auto-increment. |
| pincode | NOT NULL | Required. |

---

### secondary_education, inter_diploma, exam_schedule
| Column / Constraint | Type | Notes |
|---------------------|------|--------|
| **id** | PK | Auto-increment. |

No unique business keys; link to student/application by application design (e.g. stu_id, batch_id).

---

### step_cache
| Column / Constraint | Type | Notes |
|---------------------|------|--------|
| **id** | PK | Auto-increment. |
| (session_id, user_id, step) | — | Logical key for cache; consider UNIQUE(session_id, user_id, step) to avoid duplicate step cache per session. |

---

### coupons
| Column / Constraint | Type | Notes |
|---------------------|------|--------|
| **id** | PK | Auto-increment. |
| **code** | UNIQUE, NOT NULL | Coupon code unique. |

---

### education_documents
| Column / Constraint | Type | Notes |
|---------------------|------|--------|
| **id** | PK | Auto-increment. |
| file_key, upload_batch_id | — | Optional composite key for “same batch + key” if one document per key per batch. |

---

### otp_store
| Column / Constraint | Type | Notes |
|---------------------|------|--------|
| **id** | PK | Auto-increment. |
| email, phone | index | Lookup by email or phone; no unique (multiple OTPs per email/phone over time). |

---

### master_users
| Column / Constraint | Type | Notes |
|---------------------|------|--------|
| **id** | PK | Auto-increment. |
| **email** | UNIQUE, NOT NULL, index | One master per email. |

---

### organizations
| Column / Constraint | Type | Notes |
|---------------------|------|--------|
| **id** | PK | Auto-increment. |
| official_email | index | Consider UNIQUE if one org per official email. |

---

### admin_requests
| Column / Constraint | Type | Notes |
|---------------------|------|--------|
| **id** | PK | Auto-increment. |
| official_email | index | Not unique; same org can request again. |

---

### admin_users
| Column / Constraint | Type | Notes |
|---------------------|------|--------|
| **id** | PK | Auto-increment. |
| **organization_id** | FK → organizations.id | NOT NULL. |
| (organization_id, email) | — | Consider UNIQUE(organization_id, email) so one email per org. |

---

### usage_logs
| Column / Constraint | Type | Notes |
|---------------------|------|--------|
| **id** | PK | Auto-increment. |
| **organization_id** | FK → organizations.id | Optional. |

---

## Applying schema changes

- **New installs:** Create tables from current models (e.g. `Base.metadata.create_all(engine)`).
- **Existing DB:** Add unique/constraints via migrations. For `leads`, remove duplicate `email`/`p_number` before adding UNIQUE on those columns.
- **payment_applications.transaction_id:** Already UNIQUE in model; ensure migration adds this if the table was created earlier without it.
