"""Local draft-shape checks, not a claim of agreement with Member 2 contracts."""

import pytest
from bizbazaar_analytics import AnalyticsConfig, TransactionInput, TransactionStatus
from pydantic import TypeAdapter, ValidationError


def test_transaction_fields_match_the_handoff():
    schema = TransactionInput.model_json_schema()
    expected = {"merchant_id", "transaction_id", "amount_paise", "timestamp", "status"}
    assert set(schema["properties"]) == set(schema["required"]) == expected
    assert schema["additionalProperties"] is False
    assert schema["properties"]["amount_paise"]["type"] == "integer"
    assert schema["properties"]["timestamp"]["type"] == "string"
    assert schema["properties"]["timestamp"]["format"] == "date-time"
    assert set(schema["properties"]["status"]["enum"]) == {
        "SUCCESS",
        "PENDING",
        "FAILED",
        "REFUNDED",
    }


def test_config_does_not_silently_extend_the_shared_interface():
    assert set(AnalyticsConfig.model_fields) == {"timezone", "start_date", "end_date"}


@pytest.mark.parametrize("value", ["delivered", "captured", "success"])
def test_provider_statuses_require_an_explicit_mapping(value):
    with pytest.raises(ValidationError):
        TypeAdapter(TransactionStatus).validate_python(value)
