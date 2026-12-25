"""Concrete model repositories implementing IModelRepository (LSP & DIP)."""

from pathlib import Path

import joblib

from app.domain.interfaces import IModelRepository


class JoblibModelRepository(IModelRepository):
    """Loads a scikit-learn pipeline persisted with joblib (with safe heuristic fallback)."""

    def __init__(self, model_path: str = "ml/artifacts/delay_model.joblib") -> None:
        self._model_path = Path(model_path)
        self._model = None
        self._version = "heuristic-v1"
        self._load()

    def _load(self) -> None:
        if self._model_path.exists():
            self._model = joblib.load(self._model_path)
            self._version = "mlflow-sklearn-v1"

    def predict_proba(self, features: list[float]) -> float:
        """Predict delay probability using the trained model or deterministic fallback."""
        if self._model is not None:
            proba = self._model.predict_proba([features])[0][1]
            return float(round(proba, 4))

        # Deterministic fallback when artifact is not yet generated
        _, risk_score, progress, days_remaining, severity = features
        score = 0.15
        if days_remaining <= 3 and progress < 70:
            score += 0.55
        elif days_remaining <= 7 and progress < 50:
            score += 0.35
        if risk_score >= 16:
            score += 0.15
        if severity >= 3:
            score += 0.10
        return float(round(min(0.99, max(0.01, score)), 4))

    def get_version(self) -> str:
        """Return loaded model version."""
        return self._version
