"""FastAPI application entrypoint."""

from fastapi import FastAPI

from app.api.routes import router

app = FastAPI(
    title="CRI Souss-Massa - Service Intelligent E-Gouvernance",
    description=(
        "Microservice ML (SOLID, MLflow, Prometheus) pour la prédiction des retards CAPA/CRUI"
    ),
    version="1.0.0",
)

app.include_router(router)
