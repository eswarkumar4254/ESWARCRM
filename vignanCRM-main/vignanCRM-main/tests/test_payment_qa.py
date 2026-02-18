"""
Tests for PayU Payment QA monitoring (app.payment_qa).
Validates structured log format: transaction_id, step, status, error_code, error_reason, recommended_fix.
Run: pytest tests/test_payment_qa.py -v
"""
import json
import logging

import pytest

from app.payment_qa import (
    STEP_INDEX,
    log_callback_hash_fail,
    log_callback_missing_txnid,
    log_callback_response_capture,
    log_callback_success,
    log_init_fail,
    log_init_success,
    log_step,
)


class PayUQALogCapture(logging.Handler):
    """Capture PAYU_QA log lines as parsed JSON."""

    def __init__(self):
        super().__init__()
        self.entries = []

    def emit(self, record):
        try:
            msg = record.getMessage()
            if "PAYU_QA " in msg:
                json_str = msg.split("PAYU_QA ", 1)[1].strip()
                self.entries.append(json.loads(json_str))
        except Exception:
            pass


@pytest.fixture
def qa_log():
    """Attach capture to payment_qa logger; yield entries list; detach after test."""
    logger = logging.getLogger("payment_qa")
    capture = PayUQALogCapture()
    capture.setLevel(logging.INFO)
    logger.addHandler(capture)
    logger.setLevel(logging.INFO)
    yield capture.entries
    logger.removeHandler(capture)


def _assert_entry(entry: dict, transaction_id: str, step: str, status: str, step_index: int):
    assert entry["transaction_id"] == transaction_id
    assert entry["step"] == step
    assert entry["step_index"] == step_index
    assert entry["status"] == status
    assert "timestamp_utc" in entry


def test_log_step_pass(qa_log):
    log_step("TXN123", "CHECKOUT_INIT", "Pass", payload_summary={"amount": 1200})
    assert len(qa_log) == 1
    e = qa_log[0]
    _assert_entry(e, "TXN123", "CHECKOUT_INIT", "Pass", 1)
    assert e.get("payload_summary") == {"amount": 1200}
    assert e.get("error_code") is None


def test_log_step_fail_with_recommended_fix(qa_log):
    log_step(
        "TXN456",
        "CALLBACK_RESPONSE_HASH",
        "Fail",
        error_code="hash_mismatch",
        error_reason="Hash did not match",
    )
    assert len(qa_log) == 1
    e = qa_log[0]
    _assert_entry(e, "TXN456", "CALLBACK_RESPONSE_HASH", "Fail", 6)
    assert e["error_code"] == "hash_mismatch"
    assert e["error_reason"] == "Hash did not match"
    assert "MERCHANT_SALT" in (e.get("recommended_fix") or "")


def test_log_init_success(qa_log):
    log_init_success("TXN789", 1200.0, "VSAT Application Fee")
    assert len(qa_log) == 2
    _assert_entry(qa_log[0], "TXN789", "CHECKOUT_INIT", "Pass", 1)
    assert qa_log[0]["payload_summary"]["amount"] == 1200
    _assert_entry(qa_log[1], "TXN789", "HASH_GENERATION", "Pass", 2)


def test_log_init_fail(qa_log):
    log_init_fail("unknown", "invalid_phone", "Valid 10-digit phone required")
    assert len(qa_log) == 1
    e = qa_log[0]
    _assert_entry(e, "unknown", "CHECKOUT_INIT", "Fail", 1)
    assert e["error_code"] == "invalid_phone"
    assert e["error_reason"] == "Valid 10-digit phone required"


def test_log_callback_response_capture(qa_log):
    log_callback_response_capture("TXN111", "success", "Payment successful")
    assert len(qa_log) == 1
    e = qa_log[0]
    _assert_entry(e, "TXN111", "PAYU_RESPONSE_CAPTURE", "Pass", 5)
    assert e["gateway_response_summary"]["status"] == "success"
    assert e["gateway_response_summary"]["message"] == "Payment successful"


def test_log_callback_hash_fail(qa_log):
    log_callback_hash_fail("TXN222", "hash_mismatch")
    assert len(qa_log) == 1
    e = qa_log[0]
    _assert_entry(e, "TXN222", "CALLBACK_RESPONSE_HASH", "Fail", 6)
    assert e["error_code"] == "hash_mismatch"
    assert "recommended_fix" in e and e["recommended_fix"]


def test_log_callback_success(qa_log):
    log_callback_success("TXN333", "success", db_updated=True)
    assert len(qa_log) == 3
    _assert_entry(qa_log[0], "TXN333", "CALLBACK_RESPONSE_HASH", "Pass", 6)
    _assert_entry(qa_log[1], "TXN333", "CALLBACK_REDIRECT", "Pass", 7)
    _assert_entry(qa_log[2], "TXN333", "DB_UPDATE", "Pass", 8)
    assert qa_log[2]["payload_summary"]["payment_status"] == "completed"
    assert qa_log[2]["payload_summary"]["db_updated"] is True


def test_log_callback_success_failed_status(qa_log):
    log_callback_success("TXN444", "failure", db_updated=True)
    assert len(qa_log) == 3
    assert qa_log[2]["payload_summary"]["payment_status"] == "failed"


def test_log_callback_missing_txnid(qa_log):
    log_callback_missing_txnid()
    assert len(qa_log) == 1
    e = qa_log[0]
    _assert_entry(e, "unknown", "PAYU_RESPONSE_CAPTURE", "Fail", 5)
    assert e["error_code"] == "missing_txnid"


def test_step_index_consistency():
    """STEP_INDEX matches expected steps 1-9."""
    from app.payment_qa import (
        STEP_CALLBACK_REDIRECT,
        STEP_CALLBACK_RESPONSE_HASH,
        STEP_CHECKOUT_INIT,
        STEP_DB_UPDATE,
        STEP_HASH_GENERATION,
        STEP_PAYU_RESPONSE_CAPTURE,
    )
    assert STEP_INDEX[STEP_CHECKOUT_INIT] == 1
    assert STEP_INDEX[STEP_HASH_GENERATION] == 2
    assert STEP_INDEX[STEP_PAYU_RESPONSE_CAPTURE] == 5
    assert STEP_INDEX[STEP_CALLBACK_RESPONSE_HASH] == 6
    assert STEP_INDEX[STEP_CALLBACK_REDIRECT] == 7
    assert STEP_INDEX[STEP_DB_UPDATE] == 8
