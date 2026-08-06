from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from app.models.dashboard import AlertType, AlertSeverity, ActionType, ActionStatus, ApprovalStatus

class AlertResponse(BaseModel):
    id: int
    type: AlertType
    severity: AlertSeverity
    message: str
    related_case_id: Optional[int] = Field(None, alias="relatedCaseId")
    related_vendor_id: Optional[int] = Field(None, alias="relatedVendorId")
    created_at: datetime = Field(alias="createdAt")
    read: bool

    class Config:
        from_attributes = True
        populate_by_name = True

class ActionResponse(BaseModel):
    id: int
    case_id: int = Field(alias="caseId")
    case_number: str = Field(alias="caseNumber", default="N/A")
    type: ActionType
    status: ActionStatus
    title: str
    content: str
    created_at: datetime = Field(alias="createdAt")

    class Config:
        from_attributes = True
        populate_by_name = True

class ActionStatusUpdate(BaseModel):
    status: ActionStatus

class ApprovalResponse(BaseModel):
    id: int
    action_id: int = Field(alias="actionId")
    case_id: int = Field(alias="caseId")
    case_number: str = Field(alias="caseNumber", default="N/A")
    title: str
    summary: str
    ai_reasoning: str = Field(alias="aiReasoning")
    status: ApprovalStatus
    requested_at: datetime = Field(alias="requestedAt")
    decided_at: Optional[datetime] = Field(None, alias="decidedAt")
    notes: Optional[str] = None

    class Config:
        from_attributes = True
        populate_by_name = True

class ApprovalDecision(BaseModel):
    decision: str # approve, reject, modify
    notes: Optional[str] = None

class TimelineEvent(BaseModel):
    id: str
    timestamp: str
    title: str
    description: str

class CurrentTask(BaseModel):
    id: str
    title: str
    progress: int
    status: str

class MissionSummary(BaseModel):
    total_vendors: int = Field(alias="totalVendors")
    high_risk_vendors: int = Field(alias="highRiskVendors")
    active_cases: int = Field(alias="activeCases")
    pending_approvals: int = Field(alias="pendingApprovals")
    itc_at_risk: float = Field(alias="itcAtRisk")
    recoverable_itc: float = Field(alias="recoverableItc")
    cases_resolved: int = Field(alias="casesResolved")
    system_health: int = Field(alias="systemHealth")
    timeline: List[TimelineEvent] = []
    current_tasks: List[CurrentTask] = Field(alias="currentTasks", default=[])


class KnowledgeGraphNode(BaseModel):
    id: str
    type: str
    label: str
    data: dict = {}

class KnowledgeGraphEdge(BaseModel):
    id: str
    source: str
    target: str
    relation: str

class KnowledgeGraphData(BaseModel):
    nodes: List[KnowledgeGraphNode]
    edges: List[KnowledgeGraphEdge]
