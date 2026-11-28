# app.api.routes.datasets.py
import csv
from fastapi import APIRouter, UploadFile, File, HTTPException
from app.data.builtin_datasets import DatasetName, DATASET_LOADERS, get_data
from app.utils.formatting import get_class_distribution
from app.services.datasets_service import build_dataset_preview
from app.data.uploaded_datasets import read_uploaded_dataset


dataset_router = APIRouter(prefix='/datasets', tags=['Datasets'])

@dataset_router.get("")
def list_datasets():
    datasets = []
    for dataset_name in DATASET_LOADERS:
        X, y, class_names = get_data(dataset_name)
        datasets.append(
            {
                "name": dataset_name,
                "display_name": dataset_name.replace("_", " ").title(),
                "samples": int(X.shape[0]),
                "features": int(X.shape[1]),
                "classes": class_names.tolist(),
                "class_distribution": get_class_distribution(y, class_names),
            }
        )
    return {"datasets": datasets}

@dataset_router.get("/{dataset_name}/preview")
def preview_standard_dataset(dataset_name: DatasetName):
    data = DATASET_LOADERS[dataset_name]()
    return build_dataset_preview(
        data.data, data.target, data.target_names, data.feature_names,
        dataset_name.replace("_", " ").title(),
        images=data.images if dataset_name == "digits" else None,
    )

@dataset_router.post("/preview-upload")
async def preview_uploaded_dataset(file: UploadFile = File(...)):
    try:
        X, y, class_names, display_name, feature_names = await read_uploaded_dataset(
            file, include_feature_names=True
        )
        return build_dataset_preview(X, y, class_names, feature_names, display_name)
    except (ValueError, csv.Error) as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error
    finally:
        await file.close()
