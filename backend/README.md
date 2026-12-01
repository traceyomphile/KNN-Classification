# KNN Classification Backend

The backend is the FastAPI service responsible for dataset access, uploaded-file validation, KNN model evaluation, and visualisation payloads.

## Project Structure

- `app/src/Main.py` — creates the FastAPI application and CORS configuration.
- `app/api/` — health, dataset, analysis, and custom-classification routes.
- `app/data/` — built-in scikit-learn datasets and uploaded CSV/TSV parsing.
- `app/data/uploaded/` — upload parsing, validation, and transformation helpers.
- `app/ml/` — train/test splitting, scaling, K-value evaluation, metrics, and visualisation.
- `app/schemas/` — Pydantic request and response models.
- `app/services/` — dataset previews and analysis orchestration.
- `app/utils/` — formatting and report helpers.
- `requirements.txt` — Python dependencies.

## Responsibilities

- List and preview built-in datasets: Iris, Digits, Wine, and Breast Cancer.
- Validate and process CSV or TSV uploads.
- Split datasets into training and test sets and standardise features.
- Evaluate odd K values with cross-validation and identify the optimal K.
- Generate accuracy metrics, confusion matrices, PCA plots, and neighbour explanations.
- Classify custom feature points using a completed in-memory analysis.

## Technologies

- Python
- FastAPI and Uvicorn
- Pydantic and Pydantic Settings
- NumPy
- scikit-learn
- Python Multipart

## Run

From the project root:

```bash
make install-backend
make backend
```

The API is available at http://localhost:8000, with interactive documentation at http://localhost:8000/docs.

## API

- `GET /api/health` — service status.
- `GET /api/datasets` — built-in dataset catalogue.
- `GET /api/datasets/{dataset_name}/preview` — standard dataset preview.
- `POST /api/datasets/preview-upload` — uploaded dataset preview.
- `POST /api/analyse` — analyse a built-in dataset.
- `POST /api/analyse-upload` — analyse an uploaded dataset.
- `POST /api/classify` — classify a custom feature point.
