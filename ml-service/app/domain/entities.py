"""Domain entities and value objects for CRI Souss-Massa delay prediction."""

from dataclasses import dataclass
from enum import Enum


class ProcessCategory(str, Enum):
    """ISO 9001 process families used at CRI Souss-Massa."""

    MANAGEMENT = "Management"
    OPERATIONNEL = "Opérationnel"
    SUPPORT = "Support"


@dataclass(frozen=True)
class ActionRiskInput:
    """Immutable domain input representing a CAPA action or CRUI dossier."""

    process_category: ProcessCategory
    risk_score: int
    progress: int
    days_remaining: int
    severity_level: int

    def to_feature_vector(self) -> list[float]:
        """Convert domain attributes into a numeric feature vector."""
        category_map = {
            ProcessCategory.MANAGEMENT: 0.0,
            ProcessCategory.OPERATIONNEL: 1.0,
            ProcessCategory.SUPPORT: 2.0,
        }
        return [
            category_map[self.process_category],
            float(self.risk_score),
            float(self.progress),
            float(self.days_remaining),
            float(self.severity_level),
        ]


@dataclass(frozen=True)
class DelayPrediction:
    """Prediction output returned by the intelligent governance service."""

    delay_risk: bool
    probability: float
    risk_label: str
    recommended_escalation: str
    model_version: str
