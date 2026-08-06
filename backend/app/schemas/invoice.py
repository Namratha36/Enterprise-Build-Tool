from pydantic import BaseModel, Field
from typing import Optional
from datetime import date, datetime
from app.models.invoice import InvoiceSource

class InvoiceBase(BaseModel):
    invoice_number: str = Field(alias="invoiceNumber")
    vendor_id: int = Field(alias="vendorId")
    source: InvoiceSource
    invoice_date: date = Field(alias="invoiceDate")
    taxable_value: float = Field(alias="taxableValue")
    gst_amount: float = Field(alias="gstAmount")
    itc_amount: float = Field(alias="itcAmount")
    matched: bool = False
    mismatch_reason: Optional[str] = Field(default=None, alias="mismatchReason")

class InvoiceCreate(InvoiceBase):
    pass

class InvoiceResponse(InvoiceBase):
    id: int
    created_at: datetime = Field(alias="createdAt")
    vendor_name: Optional[str] = Field(default=None, alias="vendorName")

    class Config:
        from_attributes = True
        populate_by_name = True
