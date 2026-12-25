"""Abstract interfaces enforcing Dependency Inversion (SOLID - D) and ISP (SOLID - I)."""

from abc import ABC, abstractmethod

from app.domain.entities import ActionRiskInput, DelayPrediction


class IModelRepository(ABC):
    """Abstraction for loading and querying a trained ML model."""

    @abstractmethod
    def predict_proba(self, features: list[float]) -> float:
        """Return probability of delay (0.0 to 1.0)."""

    @abstractmethod
    def get_version(self) -> str:
        """Return active model version identifier."""


class IPredictionStrategy(ABC):
    """Abstraction for classifying delay probability into GRC/SMQ escalation levels."""

    @abstractmethod
    def classify(self, probability: float, model_version: str) -> DelayPrediction:
        """Map raw probability to business risk label and escalation."""


class IPredictionService(ABC):
    """Application service interface for delay risk prediction."""

    @abstractmethod
    def predict(self, payload: ActionRiskInput) -> DelayPrediction:
        """Compute delay prediction for a given CAPA action or dossier."""
