from sqlalchemy import Column, Integer, String, Enum, DateTime
from sqlalchemy.sql import func
from app.db.base_class import Base
import enum

class UploadType(str, enum.Enum):
    gstr1 = "gstr1"
    gstr2b = "gstr2b"
    gstr3b = "gstr3b"

class Upload(Base):
    __tablename__ = "uploads"

    id = Column(Integer, primary_key=True, index=True)
    type = Column(Enum(UploadType), nullable=False)
    file_name = Column(String, nullable=False)
    content = Column(String, nullable=False) # Store CSV content as text
    rows_processed = Column(Integer, nullable=False, default=0)
    uploaded_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
