from pydantic import BaseModel, Field
from typing import Optional

class CopilotQuery(BaseModel):
    query: str = Field(alias="question")
    context: Optional[str] = None

    class Config:
        populate_by_name = True

class CopilotResponse(BaseModel):
    answer: str
    suggestions: list[str] = []
