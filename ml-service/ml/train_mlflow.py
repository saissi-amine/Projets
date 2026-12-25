"""MLflow Experiment Tracking & Model Registry for CRI Souss-Massa Delay Prediction."""

import os
from pathlib import Path

import joblib
import mlflow
import mlflow.sklearn
import numpy as np
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler


def generate_crism_dataset(n_samples: int = 800, seed: int = 42) -> tuple[np.ndarray, np.ndarray]:
    """Generate realistic synthetic CRI Souss-Massa CAPA / CRUI delay dataset."""
    rng = np.random.default_rng(seed)
    category = rng.integers(0, 3, size=n_samples)
    risk_score = rng.integers(1, 25, size=n_samples)
    progress = rng.integers(0, 101, size=n_samples)
    days_remaining = rng.integers(-10, 45, size=n_samples)
    severity = rng.integers(1, 5, size=n_samples)

    X = np.column_stack([category, risk_score, progress, days_remaining, severity]).astype(float)
    logit = (
        -0.06 * progress
        - 0.14 * days_remaining
        + 0.12 * risk_score
        + 0.45 * severity
        + rng.normal(0, 0.8, size=n_samples)
    )
    y = (logit > 0.5).astype(int)
    return X, y


def train_and_track() -> None:
    """Train candidate models, log metrics to MLflow, and save best artifact."""
    tracking_uri = os.getenv("MLFLOW_TRACKING_URI", "file:./mlruns")
    mlflow.set_tracking_uri(tracking_uri)
    mlflow.set_experiment("CRI-Souss-Massa-Delay-Prediction")

    X, y = generate_crism_dataset()
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    candidates = {
        "LogisticRegression": Pipeline(
            [("scaler", StandardScaler()), ("clf", LogisticRegression(max_iter=500))]
        ),
        "RandomForest": RandomForestClassifier(n_estimators=120, max_depth=6, random_state=42),
        "GradientBoosting": GradientBoostingClassifier(
            n_estimators=100, learning_rate=0.08, random_state=42
        ),
    }

    best_auc = -1.0
    best_model = None
    best_name = ""

    for name, model in candidates.items():
        with mlflow.start_run(run_name=name):
            model.fit(X_train, y_train)
            preds = model.predict(X_test)
            probas = model.predict_proba(X_test)[:, 1]

            acc = float(accuracy_score(y_test, preds))
            f1 = float(f1_score(y_test, preds))
            auc = float(roc_auc_score(y_test, probas))

            mlflow.log_param("model_family", name)
            mlflow.log_param("n_features", X.shape[1])
            mlflow.log_metric("accuracy", round(acc, 4))
            mlflow.log_metric("f1_score", round(f1, 4))
            mlflow.log_metric("roc_auc", round(auc, 4))
            mlflow.sklearn.log_model(model, artifact_path="model")

            print(f"[{name}] accuracy={acc:.4f}, f1={f1:.4f}, roc_auc={auc:.4f}")
            if auc > best_auc:
                best_auc = auc
                best_model = model
                best_name = name

    artifacts_dir = Path("ml/artifacts")
    artifacts_dir.mkdir(parents=True, exist_ok=True)
    out_path = artifacts_dir / "delay_model.joblib"
    joblib.dump(best_model, out_path)
    print(f"Best model '{best_name}' (ROC-AUC={best_auc:.4f}) saved to {out_path}")


if __name__ == "__main__":
    train_and_track()
