import os
import shutil
from fastapi import UploadFile

def save_temp_file(uploaded_file: UploadFile) -> str:
    """
    Save uploaded file to /temp and return its path.
    """
    os.makedirs("temp", exist_ok=True)
    temp_path = os.path.join("temp", uploaded_file.filename)
    with open(temp_path, "wb") as buffer:
        shutil.copyfileobj(uploaded_file.file, buffer)
    return temp_path
