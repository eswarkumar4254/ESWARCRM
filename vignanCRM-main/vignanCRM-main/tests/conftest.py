"""
Pytest configuration. Ensures OWNER_DATABASE_URL is unset for tests that expect
"owner DB not configured" (503). Run with OWNER_DATABASE_URL set only when testing
full flow against a real owner DB.
"""
import os

# Optional: force no owner DB for predictable 503 on validate when key provided
# Comment out or set OWNER_DATABASE_URL in env to test with real owner DB
if "OWNER_DATABASE_URL" not in os.environ:
    os.environ.setdefault("OWNER_DATABASE_URL", "")
