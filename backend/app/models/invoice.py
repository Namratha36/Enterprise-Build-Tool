from sqlalchemy import Column, Integer, String, Float, Boolean, Date, Enum, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.db.base_class import Base
from app.models.upload import UploadType
import enum

class InvoiceSource(str, enum.Enum):
    gstr1 = "gstr1"
    gstr2b = "gstr2b"
    gstr3b = "gstr3b"

class Invoice(Base):
    __tablename__ = "invoices"

    id = Column(Integer, primary_key=True, index=True)
    invoice_number = Column(String, nullable=False, index=True)
    vendor_id = Column(Integer, ForeignKey("vendors.id"), nullable=False)
    source = Column(Enum(InvoiceSource), nullable=False)
    invoice_date = Column(Date, nullable=False)
    taxable_value = Column(Float, nullable=False)
    gst_amount = Column(Float, nullable=False)
    itc_amount = Column(Float, nullable=False)
    matched = Column(Boolean, nullable=False, default=False)
    mismatch_reason = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    vendor = relationship("Vendor")
