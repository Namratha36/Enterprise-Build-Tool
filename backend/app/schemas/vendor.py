from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models.vendor import VendorStatus

from pydantic import Field

class VendorBase(BaseModel):
    name: str
    gstin: str
    risk_score: int = Field(alias="riskScore")
    compliance_score: int = Field(alias="complianceScore")
    historical_behavior: str = Field(alias="historicalBehavior")
    recovery_probability: int = Field(alias="recoveryProbability")
    avg_response_time_days: float = Field(alias="avgResponseTimeDays")
    status: VendorStatus

class VendorCreate(VendorBase):
    pass

class VendorResponse(VendorBase):
    id: int
    created_at: datetime = Field(alias="createdAt")
    
    class Config:
        from_attributes = True
        populate_by_name = True
