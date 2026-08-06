from fastapi import APIRouter
from app.schemas.copilot import CopilotQuery, CopilotResponse
from app.services.ai_service import query_gemini

router = APIRouter()

@router.post("/query", response_model=CopilotResponse)
async def query_copilot_endpoint(query_in: CopilotQuery):
    prompt = query_in.query
    if query_in.context:
        prompt = f"Context: {query_in.context}\n\nQuestion: {prompt}"
        
    answer = await query_gemini(prompt)
    
    # Simple mocked suggestions for now
    suggestions = ["Show me high risk vendors", "Explain the latest mismatch", "Generate a compliance report"]
    
    return CopilotResponse(
        answer=answer,
        suggestions=suggestions
    )
