# app.data.uploaded.validator

import numpy as np

ALLOWED_EXTENSIONS = {'.csv', '.tsv'}
MAX_DATA_ROWS = 10_000

def validate_extension(extension: str):
    if extension not in ALLOWED_EXTENSIONS:
        raise ValueError("Only CSV and TSV files are allowed.")

def validate_file_size(content: bytes, maximum_size: int):
    if len(content) > maximum_size:
        raise ValueError("The uploaded file must be 10 MB or smaller.")

def validate_rows(rows: list[list[str]]):
    if len(rows) < 3:
        raise ValueError(
            "The file needs a header row and at least two data rows."
        )

def validate_header(header: list[str]):
    if len(header) < 3:
        raise ValueError(
            "The file needs at least two numeric feature "
            "columns and one target column."
        )

    if any(not name for name in header):
        raise ValueError("Every column must have a name in the header row.")

def validate_data_rows(data_rows: list[list[str]]):
    if len(data_rows) > MAX_DATA_ROWS:
        raise ValueError("Uploaded datasets are limited to 10 000 data rows.")

def validate_row(row: list[str], expected_columns: int, row_number: int):
    if len(row) != expected_columns:
        raise ValueError(
            f'Row {row_number} has {len(row)} columns; '
            f"expected {expected_columns}"
        )

    if any(value == "" for value in row):
        raise ValueError(
            f"Row {row_number} contains a missing value."
        )

def validate_features(X: np.ndarray):
    if not np.isfinite(X).all():
        raise ValueError("Feature values must be finite numbers.")

def validate_classes(y: np.ndarray, class_names: np.ndarray):
    if len(class_names) < 2:
        raise ValueError("The target column must contain at least two classes.")

    class_counts = np.bincount(y, minlength=len(class_names))

    if int(np.min(class_counts)) < 3:
        raise ValueError(
            "Every class needs at least three samples for a stratified train/test split."
        )
    