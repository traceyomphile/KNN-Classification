# app.api.routes.analysis.py

import traceback
from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from app.schemas.analysis import AnalysisRequest
from app.data.builtin_datasets import get_data, DATASET_LOADERS
from app.data.uploaded_datasets import read_uploaded_dataset
from app.services.analysis_service import build_analysis_response

analysis_router = APIRouter()

@analysis_router.post("/analyse")
def analyse_model(request: AnalysisRequest):
    try:
        data = DATASET_LOADERS[request.dataset]()
        X, y, class_names = data.data, data.target, data.target_names.astype(str)
        return build_analysis_response(
            X=X,
            y=y,
            class_names=class_names,
            dataset_name=request.dataset,
            display_name=request.dataset.replace("_", " ").title(),
            train_ratio=request.train_ratio,
            max_k=request.max_k,
            feature_names=data.feature_names,
        )

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except Exception as error:
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Model analysis failed: {type(error).__name__}: {error}",
        ) from error
    
@analysis_router.post("/analyse-upload")
async def analyse_upload_model(
    file: UploadFile = File(...), 
    train_ratio: float = Form(0.8, gt=0.5, lt=0.95),
    max_k: int = Form(25, ge=3, le=99)
):
    try:
        X, y, class_names, display_name, feature_names = await read_uploaded_dataset(file, include_feature_names=True)
        return build_analysis_response(
            X=X,
            y=y,
            class_names=class_names,
            dataset_name="uploaded",
            display_name=display_name,
            train_ratio=train_ratio,
            max_k=max_k,
            feature_names=feature_names
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except Exception as error:
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Uploaded dataset analysis failed: {type(error).__name__}: {error}",
        ) from error
    finally:
        await file.close()

