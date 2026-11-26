# app.utils.formatting.py
import numpy as np

def get_class_distribution(y: np.ndarray, class_names: np.ndarray):
    counts = np.bincount(y, minlength=len(class_names))
    return [
        {
            "class_index": class_index,
            "class_name": str(class_names[class_index]),
            "samples": int(count),
        }
        for class_index, count in enumerate(counts)
    ]

def serialise_report(report: dict) -> dict:
    serialised: dict = {}
    for label, values in report.items():
        if isinstance(values, dict):
            serialised[label] = {
                metric: round(float(value), 4)
                for metric, value in values.items()
            }
        else:
            serialised[label] = round(float(values), 4)
    return serialised

