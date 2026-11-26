# app.schemas.analysis.py

from pydantic import BaseModel, Field
from app.data.builtin_datasets import DatasetName

class AnalysisRequest(BaseModel):
    dataset: DatasetName = "iris"
    train_ratio: float = Field(default=0.8, gt=0.5, lt=0.95)
    max_k: int = Field(default=50, ge=3, le=99)
