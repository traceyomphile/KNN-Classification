# app.ml.visualisation.py
import numpy as np
from sklearn.decomposition import PCA
from sklearn.neighbors import KNeighborsClassifier


def project_to_two_dimensions(
    X_train: np.ndarray,
    X_test: np.ndarray,
    *, return_context=False,
):
    """
    Fit PCA on training data only and transform both sets.

    Coordinates are normalised with one shared scale so the 2D geometry is not
    stretched independently along the two axes.
    """
    pca = PCA(n_components=2, random_state=42)
    projected_train = pca.fit_transform(X_train)
    projected_test = pca.transform(X_test)

    combined = np.vstack([projected_train, projected_test])
    minimums = combined.min(axis=0)
    maximums = combined.max(axis=0)
    centre = (minimums + maximums) / 2
    shared_span = float(np.max(maximums - minimums))
    if shared_span == 0:
        shared_span = 1.0

    # Leave a 5% margin around the plot.
    normalised_train = 0.5 + ((projected_train - centre) / shared_span) * 0.9
    normalised_test = 0.5 + ((projected_test - centre) / shared_span) * 0.9

    result =  (normalised_train, normalised_test, pca.explained_variance_ratio_)

    return (*result, (pca, centre, shared_span)) if return_context else result


def choose_visualisation_test_cases(
    y_test: np.ndarray,
    y_pred: np.ndarray,
    maximum_cases: int = 8,
) -> list[int]:
    """Choose deterministic cases with class coverage, then include mistakes."""
    selected: list[int] = []

    # First try to show at least one genuine test sample from every class.
    for class_index in np.unique(y_test):
        candidates = np.flatnonzero(y_test == class_index)
        if len(candidates):
            selected.append(int(candidates[0]))
        if len(selected) == maximum_cases:
            return selected

    # Add misclassified cases so the visual does not pretend the model is perfect.
    for index in np.flatnonzero(y_pred != y_test):
        index = int(index)
        if index not in selected:
            selected.append(index)
        if len(selected) == maximum_cases:
            return selected

    # Fill remaining slots with deterministic held-out samples.
    for index in range(len(y_test)):
        if index not in selected:
            selected.append(index)
        if len(selected) == maximum_cases:
            break

    return selected


def build_knn_visualisation(
    X_train: np.ndarray,
    y_train: np.ndarray,
    X_test: np.ndarray,
    y_test: np.ndarray,
    y_pred: np.ndarray,
    train_ids: np.ndarray,
    test_ids: np.ndarray,
    class_names: np.ndarray,
    model: KNeighborsClassifier,
    *, projection_context=None,
):
    """Create an honest frontend payload from the fitted model and real data."""
    projected_train, projected_test, explained_variance, context = project_to_two_dimensions(
        X_train,
        X_test,
        return_context=True,
    )

    if projection_context is not None:
        projection_context.append(context)

    selected_test_indices = choose_visualisation_test_cases(y_test, y_pred)
    selected_X_test = X_test[selected_test_indices]
    neighbour_distances, neighbour_indices = model.kneighbors(
        selected_X_test,
        return_distance=True,
    )

    training_points = [
        {
            "id": int(train_ids[index]),
            "x": round(float(projected_train[index, 0]), 6),
            "y": round(float(projected_train[index, 1]), 6),
            "class_index": int(y_train[index]),
            "class_name": str(class_names[y_train[index]]),
        }
        for index in range(len(X_train))
    ]

    test_cases = []
    for visual_index, test_position in enumerate(selected_test_indices):
        nearest_positions = neighbour_indices[visual_index]
        distances = neighbour_distances[visual_index]
        neighbour_labels = y_train[nearest_positions]
        vote_counts = np.bincount(
            neighbour_labels,
            minlength=len(class_names),
        )

        neighbours = [
            {
                "rank": rank + 1,
                "training_id": int(train_ids[training_position]),
                "class_index": int(y_train[training_position]),
                "class_name": str(class_names[y_train[training_position]]),
                # This is the real distance used by KNN in full scaled space.
                "distance": round(float(distance), 6),
            }
            for rank, (training_position, distance) in enumerate(
                zip(nearest_positions, distances)
            )
        ]

        true_class_index = int(y_test[test_position])
        predicted_class_index = int(y_pred[test_position])
        test_cases.append(
            {
                "id": int(test_ids[test_position]),
                "x": round(float(projected_test[test_position, 0]), 6),
                "y": round(float(projected_test[test_position, 1]), 6),
                "true_class_index": true_class_index,
                "true_class_name": str(class_names[true_class_index]),
                "predicted_class_index": predicted_class_index,
                "predicted_class_name": str(class_names[predicted_class_index]),
                "correct": bool(predicted_class_index == true_class_index),
                "vote_counts": vote_counts.astype(int).tolist(),
                "neighbours": neighbours,
            }
        )

    return {
        "projection": {
            "method": "PCA",
            "components": 2,
            "explained_variance_ratio": [
                round(float(value), 6) for value in explained_variance
            ],
            "explained_variance_total": round(float(np.sum(explained_variance)), 6),
            "coordinate_range": [0.05, 0.95],
            "note": (
                "PCA coordinates are for display only. Neighbours and distances "
                "were calculated in the complete standardized feature space."
            ),
        },
        "training_points": training_points,
        "test_cases": test_cases,
        "neighbour_count": int(model.n_neighbors),
        "training_points_sampled": False,
        "test_case_selection": (
            "One held-out sample per class where possible, followed by genuine "
            "misclassifications and then deterministic held-out samples."
        ),
    }
