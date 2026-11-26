# app.services.analysis_service.py

import numpy as np
from sklearn.neighbors import KNeighborsClassifier
from app.ml.preprocessing import split_and_scale_data
from app.ml.evaluation import evaluate_k_values
from app.ml.visualisation import build_knn_visualisation
from app.utils.formatting import get_class_distribution, serialise_report
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
)

def build_analysis_response(
    X: np.ndarray,
    y: np.ndarray,
    class_names: np.ndarray,
    dataset_name: str,
    display_name: str,
    train_ratio: float,
    max_k: int,
):
    (
        X_train,
        y_train,
        X_test,
        y_test,
        train_ids,
        test_ids,
    ) = split_and_scale_data(X, y, train_ratio)

    k_values, cv_accuracies, test_accuracies = evaluate_k_values(
        X_train,
        y_train,
        X_test,
        y_test,
        max_k,
    )

    best_cv_index = int(np.argmax(cv_accuracies))
    optimal_k = int(k_values[best_cv_index])

    model = KNeighborsClassifier(n_neighbors=optimal_k)
    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)

    report = classification_report(
        y_test,
        y_pred,
        labels=np.arange(len(class_names)),
        target_names=class_names,
        output_dict=True,
        zero_division=0,
    )
    matrix = confusion_matrix(
        y_test,
        y_pred,
        labels=np.arange(len(class_names)),
    )

    chart_points = [
        {
            "k": int(k),
            "cv_accuracy": float(cv_accuracy),
            "test_accuracy": float(test_accuracy),
        }
        for k, cv_accuracy, test_accuracy in zip(
            k_values,
            cv_accuracies,
            test_accuracies,
        )
    ]

    visualisation = build_knn_visualisation(
        X_train=X_train,
        y_train=y_train,
        X_test=X_test,
        y_test=y_test,
        y_pred=y_pred,
        train_ids=train_ids,
        test_ids=test_ids,
        class_names=class_names,
        model=model,
    )

    return {
        "dataset": {
            "name": dataset_name,
            "display_name": display_name,
            "samples": int(X.shape[0]),
            "features": int(X.shape[1]),
            "classes": class_names.tolist(),
            "class_distribution": get_class_distribution(y, class_names),
        },
        "split": {
            "train_ratio": train_ratio,
            "test_ratio": round(1 - train_ratio, 4),
            "training_samples": int(X_train.shape[0]),
            "test_samples": int(X_test.shape[0]),
        },
        "optimal_model": {
            "k": optimal_k,
            "mean_cv_accuracy": float(cv_accuracies[best_cv_index]),
            "test_accuracy": float(test_accuracies[best_cv_index]),
        },
        "k_results": chart_points,
        "confusion_matrix": matrix.astype(int).tolist(),
        "classification_report": serialise_report(report),
        "visualisation": visualisation,
    }
