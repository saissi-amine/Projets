"""Integration tests for FastAPI endpoints (/health, /predict, /metrics)."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint() -> None:
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "healthy"


def test_predict_endpoint_valid_payload() -> None:
    res = client.post(
        "/predict",
        json={
            "process_category": "Opérationnel",
            "risk_score": 24,
            "progress": 15,
            "days_remaining": 1,
            "severity_level": 3,
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert "delay_risk" in body
    assert 0.0 <= body["probability"] <= 1.0


def test_predict_endpoint_invalid_progress_rejected() -> None:
    res = client.post(
        "/predict",
        json={
            "process_category": "Support",
            "risk_score": 10,
            "progress": 150,
            "days_remaining": 5,
            "severity_level": 2,
        },
    )
    assert res.status_code == 422


def test_metrics_endpoint_exposes_prometheus() -> None:
    res = client.get("/metrics")
    assert res.status_code == 200
    assert "crism_ml_predictions_total" in res.text
