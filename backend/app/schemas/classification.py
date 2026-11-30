# app.schemas.classification.py

from pydantic import BaseModel, Field


class CustomClassificationRequest(BaseModel):
    analysis_id: str = Field(min_length=32, max_length=32)
    values: list[float] = Field(min_length=1)