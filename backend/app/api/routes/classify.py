# app.api.routes.classify.py

import numpy as np
from app.schemas.classification import CustomClassificationRequest
from app.services.analysis_service import get_analysis_context
from fastapi import APIRouter, HTTPException

classification_router = APIRouter(prefix="/classify")

@classification_router.post("")
def classify_custom_point(request: CustomClassificationRequest):
    context = get_analysis_context(request.analysis_id)

    if len(request.values) != context["feature_count"]:
        raise HTTPException(status_code=400, detail=f"Expected {context['feature_count']} feature values.")
    
    values = np.asarray(request.values, dtype=np.float64)
    if not np.isfinite(values).all():
        raise HTTPException(status_code=400, detail="All feature values must be finite numbers.")
    
    if context["dataset_name"] == "digits" and ((values < 0).any() or (values > 16).any()):
        raise HTTPException(status_code=400, detail="Digit pixels must be between 0 and 16.")
    
    # Refuse numerical overflow instead of silently producing invalid distances.
    with np.errstate(over="ignore", invalid="ignore"):
        scaled = context["scaler"].transform(values.reshape(1, -1))
    
    if not np.isfinite(scaled).all() or np.max(np.abs(scaled)) > 1e100:
        raise HTTPException(status_code=400, detail="Feature values are too large for a reliable distance calculation.")
    
    pca, centre, span = context["projection"]
    xy = 0.5 + (pca.transform(scaled)[0] - centre) / span * 0.9
    model = context["model"]
    options = []
    
    for k in context["k_values"]:
        distances, indices = model.kneighbors(scaled, n_neighbors=k, return_distance=True)
        nearest = indices[0]
        votes = np.bincount(context["y_train"][nearest], minlength=context["class_count"])
        prediction = int(model.predict(scaled)[0]) if k == model.n_neighbors else int(np.argmax(votes))
        options.append({
            "k": k, 
            "training_ids": context["train_ids"][nearest].astype(int).tolist(),
            "distances": distances[0].round(6).tolist(), 
            "vote_counts": votes.astype(int).tolist(),
            "predicted_class_index": prediction
        })
    
    return {
        "sample": 
            {
                "id": -1, 
                "values": values.tolist(),
                "pixels": values.reshape(8, 8).tolist() if context["dataset_name"] == "digits" else None
        },
        "point": {
            "id": -1, 
            "x": float(xy[0]), 
            "y": float(xy[1])
        },
        "experiment": {
            "id": -1, 
            "options": options
        }
    }
