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
    header = [value.strip() for value in rows[0]]
    data_rows = rows[1:]

