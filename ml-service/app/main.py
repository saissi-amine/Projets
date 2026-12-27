"""FastAPI application entrypoint."""

import os

from fastapi import FastAPI

from app.api.routes import router

app = FastAPI(
    title="CRI Souss-Massa - Service Intelligent E-Gouvernance",
    description=(
        "Microservice ML (SOLID, MLflow, Prometheus) pour la prédiction des retards CAPA/CRUI"
    ),
    version="1.0.0",
    root_path=os.getenv("ROOT_PATH", ""),
)

app.include_router(router)
