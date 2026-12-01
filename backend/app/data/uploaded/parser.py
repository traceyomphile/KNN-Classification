# app.data.uploaded.parser.py

import csv
import io

DELIMITERS = {
    '.csv': ',',
    '.tsv': '\t',
}

def parse_rows(text: str, extension: str) -> list[list[str]]:
    delimiter = DELIMITERS[extension]

    rows = list(
        csv.reader(io.StringIO(text), delimiter=delimiter)
    )

    return [
        row for row in rows
        if any(value.strip() for value in row)
    ]

def extract_header_and_data(rows: list[list[str]]):
    if len(rows) < 2:
        raise ValueError("The dataset must contain at least one header row and one data row.")
    header = [value.strip() for value in rows[0]]
    data_rows = rows[1:]

    if any(len(row) != len(header) for row in data_rows):
        raise ValueError("Dataset contains inconsistent column counts.")

    return header, data_rows

