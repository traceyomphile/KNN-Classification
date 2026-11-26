# app.data.uploaded.transformer.py

import numpy as np 
from sklearn.preprocessing import LabelEncoder
from app.data.uploaded.validator import validate_row 

def convert_features(values: list[str], row_number: int):
    try:
        return [float(value) for value in values]

    except ValueError as error:
        raise ValueError(
            f"Row {row_number} contains a non-numeric feature value. "
            "Only the final target column must contain a text."
        ) from error 

def separate_features_and_targets(data_rows: list[list[str]], expected_columns: int):
    feature_rows = []
    target_values = []

    for row_number, row in enumerate(data_rows, start=2):
        cleaned = [value.strip() for value in row]
        validate_row(cleaned, expected_columns, row_number)

        features = convert_features(cleaned[:-1], row_number)
        target = cleaned[-1]

        feature_rows.append(features)
        target_values.append(target)

    return feature_rows, target_values

def create_feature_array(feature_rows: list[list[float]]):
    return np.asarray(feature_rows, dtype=np.float64)

def encode_targets(target_values: list[str]):
    encoder = LabelEncoder()

    y = encoder.fit_transform(target_values)
    class_names = encoder.classes_.astype(str)

    return y, class_names
