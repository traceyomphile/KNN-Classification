# app.services.datasets_service.py

import numpy as np

def build_dataset_preview(
    X: np.ndarray,
    y: np.ndarray,
    class_names: np.ndarray,
    feature_names,
    display_name: str,
    images=None
):
    indices = np.random.default_rng().choice(len(X), size=min(3, len(X)), replace=False)

    return {
        "display_name": display_name,
        "samples": int(X.shape[0]),
        "features": int(X.shape[1]),
        "feature_names": [str(name).title() for name in feature_names],
        "class_names": [str(name).title() for name in class_names],
        "sample_rows": [
            {
                "id": int(index),
                "class_name": str(class_names[int(y[index])]).title(),
                "values": X[index].tolist(),
                "pixels": images[index].tolist() if images is not None else None,
            }
            for index in indices
        ],
        "pixel_max": 16 if images is not None else None,
    }