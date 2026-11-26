# app.data.builtin_datasets.py
from typing import Literal
import numpy as np
from sklearn.datasets import (
    load_iris,
    load_digits,
    load_wine,
    load_breast_cancer,
)

DatasetName = Literal["iris", "digits", "wine", "breast_cancer"]
DATASET_LOADERS = {
    "iris": load_iris,
    "digits": load_digits,
    "wine": load_wine,
    "breast_cancer": load_breast_cancer,
}

def get_data(dataset_name: DatasetName):
    try:
        selected_dataset = DATASET_LOADERS[dataset_name]()
    except KeyError as error:
        valid_names = ", ".join(DATASET_LOADERS)
        raise ValueError(
            f"Unknown dataset '{dataset_name}'. Choose from: {valid_names}"
        ) from error

    X = selected_dataset.data
    y = selected_dataset.target
    class_names = selected_dataset.target_names.astype(str)
    return X, y, class_names


