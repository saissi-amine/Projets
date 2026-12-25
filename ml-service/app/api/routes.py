"""FastAPI routes and Prometheus instrumentation for the intelligent ML service."""

import time

from fastapi import APIRouter, Depends, Response
from prometheus_client import CONTENT_TYPE_LATEST, Counter, Histogram, generate_latest
from pydantic import BaseModel, Field

from app.domain.entities import ActionRiskInput, ProcessCategory
from app.domain.interfaces import IPredictionService
from app.repositories.model_repository import JoblibModelRepository
from app.services.prediction_service import CriSmEscalationStrategy, DelayPredictionService

router = APIRouter()

PREDICTION_COUNTER = Counter(
    "crism_ml_predictions_total",
    "Total number of delay predictions served",
    ["risk_label"],
)
PREDICTION_LATENCY = Histogram(
    "crism_ml_prediction_latency_seconds",
    "Latency of ML prediction requests",
)


class PredictRequest(BaseModel):
    """Validated HTTP input payload."""

    process_category: ProcessCategory = ProcessCategory.OPERATIONNEL
    risk_score: int = Field(ge=1, le=64, default=12)
    progress: int = Field(ge=0, le=100, default=30)
    days_remaining: int = Field(ge=-365, le=365, default=2)
    severity_level: int = Field(ge=1, le=4, default=2)


class PredictResponse(BaseModel):
    """HTTP response schema."""

    delay_risk: bool
    probability: float
    risk_label: str
    recommended_escalation: str
    model_version: str


_repo = JoblibModelRepository()
_strategy = CriSmEscalationStrategy()
_service = DelayPredictionService(_repo, _strategy)


def get_prediction_service() -> IPredictionService:
    """Dependency injection provider."""
    return _service


@router.get("/health")
def health_check() -> dict[str, str]:
    """Liveness probe for Docker and Kubernetes/Azure."""
    return {"status": "healthy", "model_version": _repo.get_version()}


@router.post("/predict", response_model=PredictResponse)
def predict_delay(
    body: PredictRequest,
    service: IPredictionService = Depends(get_prediction_service),
) -> PredictResponse:
    """Predict delay risk for a CRI Souss-Massa CAPA action or CRUI dossier."""
    start = time.perf_counter()
    domain_input = ActionRiskInput(
        process_category=body.process_category,
        risk_score=body.risk_score,
        progress=body.progress,
        days_remaining=body.days_remaining,
        severity_level=body.severity_level,
    )
    result = service.predict(domain_input)
    PREDICTION_COUNTER.labels(risk_label=result.risk_label).inc()
    PREDICTION_LATENCY.observe(time.perf_counter() - start)
    return PredictResponse(**result.__dict__)


@router.get("/metrics")
def prometheus_metrics() -> Response:
    """Expose Prometheus metrics endpoint for Grafana."""
    return Response(content=generate_latest(), media_type=CONTENT_TYPE_LATEST)
