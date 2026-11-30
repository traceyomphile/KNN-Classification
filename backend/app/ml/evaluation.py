# app.ml.evaluation.py
import numpy as np
from math import ceil
from sklearn.neighbors import KNeighborsClassifier
from sklearn.model_selection import StratifiedKFold
from sklearn.metrics import accuracy_score

def evaluate_k_values(
    X_train: np.ndarray,
    y_train: np.ndarray,
    X_test: np.ndarray,
    y_test: np.ndarray,
    max_k: int = 50,
):
    class_counts = np.bincount(y_train)
    populated_class_counts = class_counts[class_counts > 0]
    n_splits = min(5, int(np.min(populated_class_counts)))
    if n_splits < 2:
        raise ValueError(
            f"Not enough samples to perform cross-validation. "
            f"Minimum class count: {np.min(populated_class_counts)}"
        )

    smallest_cv_training_size = len(X_train) - ceil(len(X_train) / n_splits)
    max_valid_k = min(max_k, smallest_cv_training_size)

    k_values = list(range(1, max_valid_k + 1, 2)) 
    if not k_values:
        raise ValueError('The training set is too small to evaluate K values.')
    
    cross_validation = StratifiedKFold(
        n_splits=n_splits,
        shuffle=True,
        random_state=42,
    )

    class_count = int(np.max(y_train)) + 1
    cv_scores_by_k = {k: [] for k in k_values}

    # Find ordered neighbours once per fold, then reuse them for every K.
    for fold_train_indices, validation_indices in cross_validation.split(X_train, y_train):
        fold_X_train = X_train[fold_train_indices]
        fold_y_train = y_train[fold_train_indices]
        fold_X_validation = X_train[validation_indices]
        fold_y_validation = y_train[validation_indices]

        neighbour_model = KNeighborsClassifier(n_neighbors=max_valid_k)
        neighbour_model.fit(fold_X_train, fold_y_train)

        neighbour_indices = neighbour_model.kneighbors(
            fold_X_validation,
            return_distance=False,
        )
        neighbour_labels = fold_y_train[neighbour_indices]
        one_hot_labels = np.eye(class_count, dtype=np.int16)[neighbour_labels]
        cumulative_votes = np.cumsum(one_hot_labels, axis=1)

        for k in k_values:
            predictions = np.argmax(cumulative_votes[:, k - 1, :], axis=1)
            cv_scores_by_k[k].append(
                accuracy_score(fold_y_validation, predictions)
            )

    mean_cv_accuracies = [
        round(float(np.mean(cv_scores_by_k[k])), 4)
        for k in k_values
    ]

    test_neighbour_model = KNeighborsClassifier(n_neighbors=max_valid_k)
    test_neighbour_model.fit(X_train, y_train)

    test_neighbour_indices = test_neighbour_model.kneighbors(
        X_test,
        return_distance=False,
    )
    test_neighbour_labels = y_train[test_neighbour_indices]
    test_one_hot_labels = np.eye(class_count, dtype=np.int16)[test_neighbour_labels]
    test_cumulative_votes = np.cumsum(test_one_hot_labels, axis=1)

    test_accuracies = []
    for k in k_values:
        predictions = np.argmax(test_cumulative_votes[:, k - 1, :], axis=1)
        test_accuracies.append(
            round(float(accuracy_score(y_test, predictions)), 4)
        )

    return k_values, mean_cv_accuracies, test_accuracies
