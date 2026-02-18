"""
Tests for access-key workflow: validate endpoint, admin login with access_key.
Run: pytest tests/test_access_key_workflow.py -v
Requires: backend dependencies (fastapi, httpx). Uses TestClient (no live server).
"""
import pytest
from fastapi.testclient import TestClient

# Import app after env may be set in conftest
from app.main import app

client = TestClient(app)


def test_health():
    """Root returns ok."""
    r = client.get("/")
    assert r.status_code == 200
    assert r.json().get("status") == "ok"


def test_api_config():
    """Public config returns apiUrl and studentAppUrl."""
    r = client.get("/api/config")
    assert r.status_code == 200
    data = r.json()
    assert "apiUrl" in data
    assert "studentAppUrl" in data


def test_validate_access_key_empty():
    """Validate with empty access_key returns 200 and valid: false (no DB needed)."""
    r = client.post("/api/validate-access-key", json={"access_key": ""})
    assert r.status_code == 200
    assert r.json() == {"valid": False, "organization_name": None, "official_email": None}


def test_validate_access_key_whitespace():
    """Validate with only whitespace returns 200 and valid: false."""
    r = client.post("/api/validate-access-key", json={"access_key": "   "})
    assert r.status_code == 200
    assert r.json()["valid"] is False


def test_validate_access_key_no_body():
    """Validate without body still returns 200 (Pydantic default)."""
    r = client.post("/api/validate-access-key", json={})
    assert r.status_code == 200
    assert r.json()["valid"] is False


def test_validate_access_key_with_key_no_owner_db():
    """
    When OWNER_DATABASE_URL is not set, validate with a non-empty key returns 503.
    (Owner DB not configured.)
    """
    r = client.post("/api/validate-access-key", json={"access_key": "NITIN-CRM-DEMO-001"})
    # If owner DB is configured in env, this would be 200 with valid true/false
    # With owner DB not set we get 503
    assert r.status_code in (200, 503)
    if r.status_code == 503:
        assert "not configured" in (r.json().get("detail") or "").lower()
    else:
        assert "valid" in r.json()


def test_admin_login_missing_credentials():
    """Admin login with no email, no password, no access_key returns 400."""
    r = client.post("/api/admin/login", json={})
    assert r.status_code == 400
    assert "email" in (r.json().get("detail") or "").lower() or "access_key" in (r.json().get("detail") or "").lower()


def test_admin_login_access_key_invalid():
    """Admin login with invalid access_key returns 401."""
    r = client.post("/api/admin/login", json={"access_key": "invalid-key-12345"})
    assert r.status_code == 401
    assert "access key" in (r.json().get("detail") or "").lower() or "invalid" in (r.json().get("detail") or "").lower()


def test_admin_login_access_key_empty():
    """Admin login with empty access_key is treated as missing; 400 or 401."""
    r = client.post("/api/admin/login", json={"access_key": "   "})
    # May get 400 (provide email/password or access_key) or 401 (invalid key)
    assert r.status_code in (400, 401)


def test_admin_request_access_requires_email():
    """Request access without valid email returns 400."""
    r = client.post("/api/admin/request-access", json={"official_email": "", "organization_name": "Test"})
    assert r.status_code == 400
