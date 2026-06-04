from fastapi import APIRouter
from services.gemini import AVAILABLE_MODELS

router = APIRouter()

@router.get("/models")
async def list_models():
    return {"models": AVAILABLE_MODELS}
