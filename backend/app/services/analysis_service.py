# app.services.analysis_service.py

import numpy as np
from collections import OrderedDict
from threading import Lock
from time import monotonic
from uuid import uuid4
from fastapi import HTTPException
from sklearn.neighbors import KNeighborsClassifier
from app.ml.preprocessing import split_and_scale_data
from app.ml.evaluation import evaluate_k_values
from app.ml.visualisation import build_knn_visualisation
from app.utils.formatting import get_class_distribution, serialise_report
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
)

_ANALYSIS_TTL = 1800
_ANALYSIS_LIMIT = 8
_analysis_cache = OrderedDict()
_analysis_lock = Lock()

def remember_analysis(context):
    now = monotonic()
    with _analysis_lock:
        for key in list(_analysis_cache):
            if _analysis_cache[key][0] <= now:
                del _analysis_cache[key]
        while len(_analysis_cache) >= _ANALYSIS_LIMIT:
            _analysis_cache.popitem(last=False)
        key = uuid4().hex
        _analysis_cache[key] = (now + _ANALYSIS_TTL, context)
    return key

def get_analysis_context(key):
    with _analysis_lock:
        entry = _analysis_cache.get(key)
        if entry is None or entry[0] <= monotonic():
            _analysis_cache.pop(key, None)
            raise HTTPException(status_code=404, detail="Analysis expired or unavailable. Run analysis again.")
        return entry[1]

def build_analysis_response(
    X: np.ndarray,
    y: np.ndarray,
    class_names: np.ndarray,
    dataset_name: str,
    display_name: str,
    train_ratio: float,
    max_k: int,
    feature_names: list[str],
):
    (
        X_train,
        y_train,
        X_test,
        y_test,
        train_ids,
        test_ids,
        scaler,
    ) = split_and_scale_data(X, y, train_ratio, return_scaler=True)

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

    projection_context = []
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
        projection_context=projection_context,
    )

    feature_exploration = build_feature_exploration(
        X, y, train_ids, class_names,
        feature_names,
        visualisation, dataset_name,
    )

    feature_exploration['classification_experiments'] = build_classification_experiments(
        model, X_test, y_train, train_ids, test_ids, visualisation, k_values, len(class_names)
    )

    analysis_id = remember_analysis({
        "scaler": scaler, "projection": projection_context[0],
        "model": model, "y_train": y_train, "train_ids": train_ids,
        "k_values": tuple(int(k) for k in k_values),
        "feature_count": X.shape[1], "class_count": len(class_names),
        "dataset_name": dataset_name,
    })

    return {
        "analysis_id": analysis_id,
        "feature_exploration": feature_exploration,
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

def build_feature_exploration(
        X: np.ndarray,
        y: np.ndarray,
        train_ids: np.ndarray,
        class_names: np.ndarray,
        feature_names,
        visualisation: dict,
        dataset_name: str,
): 
    """Return original feature values and training-only class summaries."""
    names= [str(name).title() for name in feature_names]
    if len(names) != X.shape[1]:
        raise ValueError("Feature names do not match the number of feature columns.")

    class_averages = []
    for class_index, class_name in enumerate(class_names):
        ids = train_ids[y[train_ids] == class_index]
        class_averages.append({
            'class_index': class_index,
            'class_name': str(class_name).title(),
            'training_samples': int(len(ids)),
            'mean_values': X[ids].mean(axis=0).tolist() if len(ids) else None,
        })

    # Reuse the exact held-out cases in the final plot, but shuffle their
    # order so the quiz does not expose the class-based selection order.
    cases = visualisation['test_cases']
    order = np.random.default_rng(42).permutation(len(cases))
    samples = []

    for position in order:
        case = cases[int(position)]
        sample_id = int(case['id'])
        values = X[sample_id]
        samples.append({
            'id': sample_id,
            'values': values.tolist(),
            'pixels': values.reshape(8, 8).tolist() if dataset_name == 'digits' else None,
        })

    return {
        'feature_names': names,
        'training_values': [{'id': int(i), 'values': X[i].tolist()} for i in train_ids],
        'class_averages': class_averages,
        'samples': samples,
        'pixel_max': 16 if dataset_name == 'digits' else None,
    }

def build_classification_experiments(
        model,
        X_test,
        y_train,
        train_ids,
        test_ids,
        visualisation,
        k_values,
        class_count
):
    """Return neighbours for each evaluated K in the original scaled feature space."""
    cases = visualisation['test_cases']
    positions = {int(sample_id): i for i, sample_id in enumerate(test_ids)}
    selected = X_test[[positions[case['id']] for case in cases]]
    experiments = [{'id': case['id'], 'options': []} for case in cases]

    for k in k_values:
        k = int(k)
        if k == model.n_neighbors:
            for experiment, case in zip(experiments, cases):
                experiment['options'].append({
                    'k': k,
                    'training_ids': [n['training_id'] for n in case['neighbours']],
                    'distances': [n['distance'] for n in case['neighbours']],
                    'vote_counts': case['vote_counts'],
                    'predicted_class_index': case['predicted_class_index'],
                })
            continue

        distances, indices = model.kneighbors(selected, n_neighbors=k, return_distance=True)
        for i, experiment in enumerate(experiments):
            nearest = indices[i]
            votes = np.bincount(y_train[nearest], minlength=class_count)
            experiment['options'].append({
                'k': k,
                'training_ids': train_ids[nearest].astype(int).tolist(),
                'distances': distances[i].round(6).tolist(),
                'vote_counts': votes.astype(int).tolist(),
                'predicted_class_index': int(np.argmax(votes)),
            })

    return experiments


