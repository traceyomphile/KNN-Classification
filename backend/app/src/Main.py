# app.src.Main.py

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.router import api_router
from app.src.config import settings

app = FastAPI(
    title="KNN Classification Model",
    description="Runs K-Nearest Neighbours experiments on standard scikit-learn datasets",
    version="1.1.1",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.frontend_urls,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix='/api')

@app.get('/')
async def root():
    return {
        'message': 'KNN Classifier is running.',
        'docs': '/docs'

    }
