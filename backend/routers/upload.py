import os
import uuid
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from middleware.auth import get_current_user
from services.supabase_client import get_supabase_admin

router = APIRouter()

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/gif", "image/webp", "application/pdf", "text/plain"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

@router.post("/upload")
async def upload_file(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail=f"File type not allowed: {file.content_type}")
    
    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large (max 10MB)")

    supabase = get_supabase_admin()
    file_ext = file.filename.split(".")[-1] if "." in file.filename else "bin"
    storage_path = f"{user['id']}/{uuid.uuid4()}.{file_ext}"

    res = supabase.storage.from_("attachments").upload(storage_path, content, {"content-type": file.content_type})

    public_url = supabase.storage.from_("attachments").get_public_url(storage_path)

    return {
        "url": public_url,
        "path": storage_path,
        "name": file.filename,
        "type": file.content_type,
        "size": len(content),
    }
