# app.ml.preprocessing.py

import numpy as np
from sklearn.model_selection import (
    train_test_split,
)
from sklearn.preprocessing import StandardScaler

def split_and_scale_data(
    X: np.ndarray,
    y: np.ndarray,
    train_ratio: float = 0.8,
    *, return_scaler: bool = False,
):
    """Split first, then fit the scaler on training data only."""
    sample_ids = np.arange(len(X))

    (
        X_train,
        X_test,
        y_train,
        y_test,
        train_ids,
        test_ids,
    ) = train_test_split(
        X,
        y,
        sample_ids,
        train_size=train_ratio,
        random_state=42,
        shuffle=True,
        stratify=y,
    )

    scaler = StandardScaler()
    scaled_train = scaler.fit_transform(X_train)
    scaled_test = scaler.transform(X_test)
    
    if return_scaler:
        return scaled_train, y_train, scaled_test, y_test, train_ids, test_ids, scaler
    return scaled_train, y_train, scaled_test, y_test, train_ids, test_ids
