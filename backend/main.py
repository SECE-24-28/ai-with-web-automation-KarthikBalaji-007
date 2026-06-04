from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from dotenv import load_dotenv
import os

load_dotenv()

from routers import chat, conversations, upload, models as models_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("[NOVA] API starting...")
    yield
    print("[NOVA] API shutting down...")

app = FastAPI(title="NOVA API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:5173")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router, prefix="/api")
app.include_router(conversations.router, prefix="/api")
app.include_router(upload.router, prefix="/api")
app.include_router(models_router.router, prefix="/api")

@app.get("/health")
async def health():
    return {"status": "ok", "service": "NOVA API v1.0"}
