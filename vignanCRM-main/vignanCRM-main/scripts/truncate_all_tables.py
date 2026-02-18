"""
Truncate all records from all tables in the organization PostgreSQL database.
Uses DATABASE_URL (sync) from config. Run from project root:
  python -m scripts.truncate_all_tables
Or: cd vignanCRM-main/vignanCRM-main && python scripts/truncate_all_tables.py
"""
import os
import sys
from pathlib import Path

# Project root = parent of scripts/
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
os.chdir(ROOT)

# Load .env
_env = ROOT / ".env"
if _env.exists():
    from dotenv import load_dotenv
    load_dotenv(_env)

from app.config import DATABASE_URL
from sqlalchemy import create_engine, text

# Sync URL (replace async driver with sync)
SYNC_URL = DATABASE_URL.replace("postgresql+asyncpg://", "postgresql://").replace("postgresql+psycopg://", "postgresql://")

# Tables in dependency order (children first) so TRUNCATE doesn't violate FK
# follow_ups -> leads, admin_users, organizations; usage_logs -> organizations; leads -> organizations, admin_users; etc.
TRUNCATE_ORDER = [
    "follow_ups",
    "usage_logs",
    "leads",
    "payment_applications",
    "admin_users",
    "admin_requests",
    "personal_info",
    "personal_address",
    "secondary_education",
    "inter_diploma",
    "exam_schedule",
    "step_cache",
    "coupons",
    "education_documents",
    "otp_store",
    "payments_all",
    "organizations",
    "master_users",
]


def main():
    engine = create_engine(SYNC_URL)
    tables_existing = []
    with engine.connect() as conn:
        r = conn.execute(text("""
            SELECT tablename FROM pg_tables
            WHERE schemaname = 'public'
            ORDER BY tablename
        """))
        tables_in_db = [row[0] for row in r]
    # Only truncate tables that exist
    to_truncate = [t for t in TRUNCATE_ORDER if t in tables_in_db]
    if not to_truncate:
        print("No known tables found in public schema.")
        return
    tables_sql = ", ".join(f'"{t}"' for t in to_truncate)
    sql = f"TRUNCATE TABLE {tables_sql} RESTART IDENTITY CASCADE"
    print("Running:", sql)
    with engine.connect() as conn:
        conn.execute(text(sql))
        conn.commit()
    print("Done. All rows deleted from:", ", ".join(to_truncate))


if __name__ == "__main__":
    main()
