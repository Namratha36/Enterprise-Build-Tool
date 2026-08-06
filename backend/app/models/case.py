from sqlalchemy import Column, Integer, String, Float, Enum, DateTime, Date, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.db.base_class import Base
import enum

class CasePriority(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"

class CaseStatus(str, enum.Enum):
    queued = "queued"
    planning = "planning"
    executing = "executing"
    waiting = "waiting"
    escalated = "escalated"
    resolved = "resolved"

class ComplianceCase(Base):
    __tablename__ = "compliance_cases"

    id = Column(Integer, primary_key=True, index=True)
    case_number = Column(String, nullable=False, unique=True)
    vendor_id = Column(Integer, ForeignKey("vendors.id"), nullable=False)
    invoice_id = Column(Integer, ForeignKey("invoices.id"), nullable=True)
    itc_amount = Column(Float, nullable=False)
    priority = Column(Enum(CasePriority), nullable=False)
    status = Column(Enum(CaseStatus), nullable=False)
    recovery_plan = Column(String, nullable=False)
    due_date = Column(Date, nullable=False)
    owner = Column(String, nullable=False)
    confidence_score = Column(Integer, nullable=False)
    business_impact = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    vendor = relationship("Vendor")
    invoice = relationship("Invoice")
