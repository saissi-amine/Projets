"""Unit tests for DelayPredictionService and SOLID components."""

from app.domain.entities import ActionRiskInput, ProcessCategory
from app.domain.interfaces import IModelRepository
from app.services.prediction_service import CriSmEscalationStrategy, DelayPredictionService


class FakeModelRepository(IModelRepository):
    """Mock repository for isolated unit testing (DIP)."""

    def __init__(self, fixed_proba: float) -> None:
        self._fixed_proba = fixed_proba

    def predict_proba(self, features: list[float]) -> float:
        return self._fixed_proba

    def get_version(self) -> str:
        return "test-mock-v1"


def test_high_risk_triggers_escalation() -> None:
    service = DelayPredictionService(FakeModelRepository(0.85), CriSmEscalationStrategy())
    payload = ActionRiskInput(
        process_category=ProcessCategory.OPERATIONNEL,
        risk_score=24,
        progress=10,
        days_remaining=1,
        severity_level=3,
    )
    res = service.predict(payload)
    assert res.delay_risk is True
    assert res.risk_label == "Critique"
    assert res.recommended_escalation == "ESCALADE_N1_COSUIV"


def test_medium_risk_triggers_preventive_alert() -> None:
    service = DelayPredictionService(FakeModelRepository(0.55), CriSmEscalationStrategy())
    payload = ActionRiskInput(
        process_category=ProcessCategory.SUPPORT,
        risk_score=12,
        progress=45,
        days_remaining=5,
        severity_level=2,
    )
    res = service.predict(payload)
    assert res.delay_risk is True
    assert res.risk_label == "Vigilance"
    assert res.recommended_escalation == "ALERTE_PREVENTIVE_J5"


def test_low_risk_stays_controlled() -> None:
    service = DelayPredictionService(FakeModelRepository(0.15), CriSmEscalationStrategy())
    payload = ActionRiskInput(
        process_category=ProcessCategory.MANAGEMENT,
        risk_score=4,
        progress=90,
        days_remaining=20,
        severity_level=1,
    )
    res = service.predict(payload)
    assert res.delay_risk is False
    assert res.risk_label == "Maîtrisé"
    assert res.recommended_escalation == "SUIVI_STANDARD"
