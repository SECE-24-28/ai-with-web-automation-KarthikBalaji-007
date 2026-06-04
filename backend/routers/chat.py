import json
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional
from middleware.auth import get_current_user
from services.gemini import stream_chat, generate_title
from services.supabase_client import get_supabase_admin

router = APIRouter()

class ChatRequest(BaseModel):
    conversation_id: str
    message: str
    model: str = "gemini-2.0-flash"
    temperature: float = 0.7
    system_prompt: Optional[str] = None

@router.post("/chat")
async def chat(req: ChatRequest, user: dict = Depends(get_current_user)):
    supabase = get_supabase_admin()

    # Verify conversation belongs to user
    conv_res = supabase.table("conversations").select("*").eq("id", req.conversation_id).eq("user_id", user["id"]).execute()
    if not conv_res.data:
        raise HTTPException(status_code=404, detail="Conversation not found")

    # Load full history
    history_res = supabase.table("messages").select("*").eq("conversation_id", req.conversation_id).order("created_at").execute()
    history = history_res.data or []

    # Build Gemini-format history
    gemini_history = []
    for msg in history:
        role = "user" if msg["role"] == "user" else "model"
        gemini_history.append({"role": role, "parts": [{"text": msg["content"]}]})

    # Add current user message
    gemini_history.append({"role": "user", "parts": [{"text": req.message}]})

    # Save user message to DB
    supabase.table("messages").insert({
        "conversation_id": req.conversation_id,
        "role": "user",
        "content": req.message,
        "model": req.model,
    }).execute()

    # Auto-generate title if first message
    is_first = len(history) == 0
    assistant_chunks = []

    async def generate():
        nonlocal assistant_chunks
        async for chunk in stream_chat(gemini_history, req.model, req.temperature, req.system_prompt):
            # Collect assistant text for saving
            try:
                parsed = json.loads(chunk.replace("data: ", "").strip())
                if parsed.get("type") == "text":
                    assistant_chunks.append(parsed["content"])
                elif parsed.get("type") == "done":
                    full_response = "".join(assistant_chunks)
                    # Save assistant message
                    supabase.table("messages").insert({
                        "conversation_id": req.conversation_id,
                        "role": "assistant",
                        "content": full_response,
                        "model": req.model,
                        "tokens_in": parsed.get("tokens_in", 0),
                        "tokens_out": parsed.get("tokens_out", 0),
                    }).execute()
                    # Update conversation timestamp
                    supabase.table("conversations").update({"updated_at": "now()"}).eq("id", req.conversation_id).execute()
                    # Auto-title on first message
                    if is_first:
                        title = await generate_title(req.message, "gemini-1.5-flash-8b")
                        supabase.table("conversations").update({"title": title}).eq("id", req.conversation_id).execute()
                        data_with_title = json.loads(chunk.replace("data: ", "").strip())
                        data_with_title["title"] = title
                        yield f"data: {json.dumps(data_with_title)}\n\n"
                        return
            except Exception:
                pass
            yield chunk

    return StreamingResponse(generate(), media_type="text/event-stream", headers={
        "Cache-Control": "no-cache",
        "X-Accel-Buffering": "no",
    })
