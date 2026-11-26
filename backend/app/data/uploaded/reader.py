# app.data.uploaded.reader.py

from fastapi import UploadFile
from app.data.uploaded.validator import validate_file_size

MAX_FILE_SIZE = 10 * 1024 * 1024

async def read_file(file: UploadFile) -> bytes:
    content = await file.read(MAX_FILE_SIZE + 1)
    validate_file_size(content, MAX_FILE_SIZE)
    return content

def decode_file(content: bytes) -> str:
    try: 
        return content.decode('utf-8-sig')
    except UnicodeDecodeError as error:
        raise ValueError("The uploaded file must use UTF-8 text encoding.") from error

    

