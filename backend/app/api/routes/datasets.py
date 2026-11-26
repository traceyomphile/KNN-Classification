# app.api.routes.datasets.py
from fastapi import APIRouter
from app.data.builtin_datasets import DATASET_LOADERS, get_data
from app.utils.formatting import get_class_distribution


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