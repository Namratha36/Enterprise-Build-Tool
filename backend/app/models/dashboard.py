from sqlalchemy import Column, Integer, String, Boolean, Enum, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.db.base_class import Base
import enum

class AlertType(str, enum.Enum):
    high_risk_vendor = "high_risk_vendor"
    approval_required = "approval_required"
    deadline_approaching = "deadline_approaching"
    vendor_responded = "vendor_responded"
    case_resolved = "case_resolved"
    itc_recovered = "itc_recovered"

class AlertSeverity(str, enum.Enum):
    info = "info"
    warning = "warning"
    critical = "critical"

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True, index=True)
    type = Column(Enum(AlertType), nullable=False)
    severity = Column(Enum(AlertSeverity), nullable=False)
    message = Column(String, nullable=False)
    related_case_id = Column(Integer, ForeignKey("compliance_cases.id"), nullable=True)
    related_vendor_id = Column(Integer, ForeignKey("vendors.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    read = Column(Boolean, nullable=False, default=False)

class ActionType(str, enum.Enum):
    draft_email = "draft_email"
    schedule_reminder = "schedule_reminder"
    generate_audit_report = "generate_audit_report"
    request_approval = "request_approval"
    escalate_vendor = "escalate_vendor"
    track_progress = "track_progress"

class ActionStatus(str, enum.Enum):
    pending = "pending"
    in_progress = "in_progress"
    completed = "completed"

class CaseAction(Base):
    __tablename__ = "case_actions"
    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(Integer, ForeignKey("compliance_cases.id"), nullable=False)
    type = Column(Enum(ActionType), nullable=False)
    status = Column(Enum(ActionStatus), nullable=False, default=ActionStatus.pending)
    title = Column(String, nullable=False)
    content = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    case = relationship("ComplianceCase")

class ApprovalStatus(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"
    modified = "modified"

class Approval(Base):
    __tablename__ = "approvals"
    id = Column(Integer, primary_key=True, index=True)
    action_id = Column(Integer, ForeignKey("case_actions.id"), nullable=False)
    case_id = Column(Integer, ForeignKey("compliance_cases.id"), nullable=False)
    title = Column(String, nullable=False)
    summary = Column(String, nullable=False)
    ai_reasoning = Column(String, nullable=False)
    status = Column(Enum(ApprovalStatus), nullable=False, default=ApprovalStatus.pending)
    requested_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    decided_at = Column(DateTime(timezone=True), nullable=True)
    notes = Column(String, nullable=True)
