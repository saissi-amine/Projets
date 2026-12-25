"""Application services implementing SRP & OCP (SOLID)."""

from app.domain.entities import ActionRiskInput, DelayPrediction
from app.domain.interfaces import IModelRepository, IPredictionService, IPredictionStrategy


class CriSmEscalationStrategy(IPredictionStrategy):
    """Maps probability to CRI Souss-Massa CAPA escalation rules (J-5 / J0 / J+3)."""

    def classify(self, probability: float, model_version: str) -> DelayPrediction:
        if probability >= 0.70:
            return DelayPrediction(
                delay_risk=True,
                probability=probability,
                risk_label="Critique",
                recommended_escalation="ESCALADE_N1_COSUIV",
                model_version=model_version,
            )
        if probability >= 0.45:
            return DelayPrediction(
                delay_risk=True,
                probability=probability,
                risk_label="Vigilance",
                recommended_escalation="ALERTE_PREVENTIVE_J5",
                model_version=model_version,
            )
        return DelayPrediction(
            delay_risk=False,
            probability=probability,
            risk_label="Maîtrisé",
            recommended_escalation="SUIVI_STANDARD",
            model_version=model_version,
        )


class DelayPredictionService(IPredictionService):
    """Orchestrates feature extraction, model inference, and escalation classification."""

    def __init__(self, repository: IModelRepository, strategy: IPredictionStrategy) -> None:
        self._repository = repository
        self._strategy = strategy

    def predict(self, payload: ActionRiskInput) -> DelayPrediction:
        features = payload.to_feature_vector()
        probability = self._repository.predict_proba(features)
        return self._strategy.classify(probability, self._repository.get_version())
