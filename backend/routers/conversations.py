from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from middleware.auth import get_current_user
from services.supabase_client import get_supabase_admin

router = APIRouter()

class ConversationCreate(BaseModel):
    model: str = "gemini-2.0-flash"
    system_prompt: Optional[str] = None

class ConversationUpdate(BaseModel):
    title: Optional[str] = None
    pinned: Optional[bool] = None
    model: Optional[str] = None
    system_prompt: Optional[str] = None

@router.get("/conversations")
async def list_conversations(user: dict = Depends(get_current_user)):
    supabase = get_supabase_admin()
    res = supabase.table("conversations").select("*").eq("user_id", user["id"]).order("pinned", desc=True).order("updated_at", desc=True).execute()
    return res.data or []

@router.post("/conversations")
async def create_conversation(body: ConversationCreate, user: dict = Depends(get_current_user)):
    supabase = get_supabase_admin()
    res = supabase.table("conversations").insert({
        "user_id": user["id"],
        "title": "New Chat",
        "model": body.model,
        "system_prompt": body.system_prompt,
    }).execute()
    return res.data[0]

@router.get("/conversations/{conversation_id}/messages")
async def get_messages(conversation_id: str, user: dict = Depends(get_current_user)):
    supabase = get_supabase_admin()
    # Verify ownership
    conv = supabase.table("conversations").select("id").eq("id", conversation_id).eq("user_id", user["id"]).execute()
    if not conv.data:
        raise HTTPException(status_code=404, detail="Conversation not found")
    res = supabase.table("messages").select("*").eq("conversation_id", conversation_id).order("created_at").execute()
    return res.data or []

@router.patch("/conversations/{conversation_id}")
async def update_conversation(conversation_id: str, body: ConversationUpdate, user: dict = Depends(get_current_user)):
    supabase = get_supabase_admin()
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="Nothing to update")
    res = supabase.table("conversations").update(updates).eq("id", conversation_id).eq("user_id", user["id"]).execute()
    return res.data[0] if res.data else {}

@router.delete("/conversations/{conversation_id}")
async def delete_conversation(conversation_id: str, user: dict = Depends(get_current_user)):
    supabase = get_supabase_admin()
    supabase.table("conversations").delete().eq("id", conversation_id).eq("user_id", user["id"]).execute()
    return {"success": True}
