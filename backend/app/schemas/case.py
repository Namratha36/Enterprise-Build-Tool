from pydantic import BaseModel, Field
from typing import Optional
from datetime import date, datetime
from app.models.case import CasePriority, CaseStatus

class CaseBase(BaseModel):
    case_number: str = Field(alias="caseNumber")
    vendor_id: int = Field(alias="vendorId")
    invoice_id: Optional[int] = Field(default=None, alias="invoiceId")
    itc_amount: float = Field(alias="itcAmount")
    priority: CasePriority
    status: CaseStatus
    recovery_plan: str = Field(alias="recoveryPlan")
    due_date: date = Field(alias="dueDate")
    owner: str
    confidence_score: int = Field(alias="confidenceScore")
    business_impact: str = Field(alias="businessImpact")

class CaseCreate(CaseBase):
    pass

class CaseResponse(CaseBase):
    id: int
    created_at: datetime = Field(alias="createdAt")
    updated_at: datetime = Field(alias="updatedAt")
    vendor_name: Optional[str] = Field(default=None, alias="vendorName")

    class Config:
        from_attributes = True
        populate_by_name = True
