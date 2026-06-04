import os
import json
import asyncio
from typing import AsyncGenerator, Optional
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

# Available Gemini models — updated to latest (June 2026)
AVAILABLE_MODELS = [
    {"id": "gemini-2.5-pro",             "name": "Gemini 2.5 Pro",          "description": "Most intelligent, best for complex tasks",     "tier": "pro"},
    {"id": "gemini-2.5-flash",           "name": "Gemini 2.5 Flash",        "description": "Best speed/intelligence balance",              "tier": "fast"},
    {"id": "gemini-2.5-flash-lite",      "name": "Gemini 2.5 Flash Lite",   "description": "Fastest, lowest latency",                     "tier": "fast"},
    {"id": "gemini-2.0-flash",           "name": "Gemini 2.0 Flash",        "description": "Fast and capable, great for most tasks",       "tier": "fast"},
    {"id": "gemini-2.0-flash-lite",      "name": "Gemini 2.0 Flash Lite",   "description": "Ultra-fast, lightweight tasks",               "tier": "fast"},
    {"id": "gemini-1.5-pro",             "name": "Gemini 1.5 Pro",          "description": "Previous gen pro, long context (2M tokens)",   "tier": "pro"},
    {"id": "gemini-1.5-flash",           "name": "Gemini 1.5 Flash",        "description": "Previous gen, reliable and fast",              "tier": "fast"},
]

def get_model(model_id: str, temperature: float = 0.7, system_prompt: Optional[str] = None) -> genai.GenerativeModel:
    """Initialize a Gemini model with given config."""
    config = genai.GenerationConfig(temperature=temperature)
    system_instruction = system_prompt or "You are NOVA, a helpful, intelligent, and friendly AI assistant. You provide clear, accurate, and thoughtful responses."
    return genai.GenerativeModel(
        model_name=model_id,
        generation_config=config,
        system_instruction=system_instruction,
    )

async def stream_chat(
    messages: list[dict],
    model_id: str = "gemini-2.0-flash",
    temperature: float = 0.7,
    system_prompt: Optional[str] = None,
) -> AsyncGenerator[str, None]:
    """
    Stream a chat response from Gemini, yielding SSE-formatted chunks.
    messages format: [{"role": "user"|"model", "parts": [{"text": "..."}]}]
    """
    model = get_model(model_id, temperature, system_prompt)
    history = messages[:-1]  # All but the last message
    last_message = messages[-1]["parts"][0]["text"]

    chat_session = model.start_chat(history=history)

    try:
        response = await asyncio.to_thread(
            lambda: chat_session.send_message(last_message, stream=True)
        )

        total_in = 0
        total_out = 0

        for chunk in response:
            if chunk.text:
                yield f"data: {json.dumps({'type': 'text', 'content': chunk.text})}\n\n"
            if hasattr(chunk, 'usage_metadata') and chunk.usage_metadata:
                total_in = getattr(chunk.usage_metadata, 'prompt_token_count', 0) or 0
                total_out = getattr(chunk.usage_metadata, 'candidates_token_count', 0) or 0

        yield f"data: {json.dumps({'type': 'done', 'tokens_in': total_in, 'tokens_out': total_out})}\n\n"

    except Exception as e:
        yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"

async def generate_title(first_message: str, model_id: str = "gemini-2.0-flash") -> str:
    """Generate a short conversation title from the first user message."""
    model = get_model(model_id, 0.3, "Generate a short (3-6 word) title for this conversation. Reply with only the title, no quotes or punctuation.")
    try:
        response = await asyncio.to_thread(lambda: model.generate_content(first_message))
        return response.text.strip()[:80]
    except Exception:
        return first_message[:50] + ("..." if len(first_message) > 50 else "")
