# app.api.router.py

from fastapi import APIRouter
from app.api.routes.health import health_router
from app.api.routes.datasets import dataset_router
from app.api.routes.analysis import analysis_router
from app.api.routes.classify import classification_router

api_router = APIRouter()

api_router.include_router(health_router)
api_router.include_router(dataset_router)
api_router.include_router(analysis_router)
api_router.include_router(classification_router)