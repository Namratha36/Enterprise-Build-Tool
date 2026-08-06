from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from app.models.upload import UploadType

class UploadBase(BaseModel):
    type: UploadType
    file_name: str
    rows_processed: int

class UploadCreate(BaseModel):
    type: UploadType
    file_name: str = Field(alias="fileName")
    content: str

    class Config:
        populate_by_name = True

class UploadResponse(UploadBase):
    id: int
    uploaded_at: datetime

    class Config:
        from_attributes = True

class UploadStatus(BaseModel):
    type: str
    fileName: str
    rowsProcessed: int
    uploadedAt: datetime
    status: str
