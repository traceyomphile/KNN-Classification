# app.data.uploaded_datasets

from pathlib import Path
from fastapi import UploadFile
from app.data.uploaded import validator, parser, reader, transformer


async def read_uploaded_dataset(file: UploadFile, *, include_feature_names: bool = False):
    filename = file.filename or "uploaded_dataset"
    extension = Path(filename).suffix.lower()

    # 1. Read the file
    validator.validate_extension(extension)
    content = await reader.read_file(file)
    text = reader.decode_file(content)

    # 2. Parse the file
    rows = parser.parse_rows(text, extension)
    validator.validate_rows(rows)

    header, data_rows = parser.extract_header_and_data(rows)

    # 3. Validate dataset structure
    validator.validate_header(header)
    validator.validate_data_rows(data_rows)

    # 4. Transform the dataset
    features, targets = transformer.separate_features_and_targets(data_rows, len(header))
    X = transformer.create_feature_array(features)
    y, class_names = transformer.encode_targets(targets)

    # 5. Validate transformed dataset
    validator.validate_features(X)
    validator.validate_classes(y, class_names)

    # 6. Get feature names
    if include_feature_names:
        return X, y, class_names, Path(filename).stem, header[:-1]

    return X, y, class_names, Path(filename).stem 

    
