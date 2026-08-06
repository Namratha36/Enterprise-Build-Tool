from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func

from app.db.session import get_db
from app.models.vendor import Vendor, VendorStatus
from app.models.case import ComplianceCase, CaseStatus
from app.models.dashboard import Approval, ApprovalStatus
from app.schemas.dashboard import MissionSummary, KnowledgeGraphData, KnowledgeGraphNode, KnowledgeGraphEdge

router = APIRouter()

@router.get("/mission-control", response_model=MissionSummary)
async def get_mission_control(db: AsyncSession = Depends(get_db)):
    total_vendors = (await db.execute(select(func.count(Vendor.id)))).scalar() or 0
    high_risk_vendors = (await db.execute(select(func.count(Vendor.id)).where(Vendor.status != VendorStatus.compliant))).scalar() or 0
    active_cases = (await db.execute(select(func.count(ComplianceCase.id)).where(ComplianceCase.status != CaseStatus.resolved))).scalar() or 0
    cases_resolved = (await db.execute(select(func.count(ComplianceCase.id)).where(ComplianceCase.status == CaseStatus.resolved))).scalar() or 0
    pending_approvals = (await db.execute(select(func.count(Approval.id)).where(Approval.status == ApprovalStatus.pending))).scalar() or 0
    
    itc_at_risk = (await db.execute(select(func.sum(ComplianceCase.itc_amount)).where(ComplianceCase.status != CaseStatus.resolved))).scalar() or 0.0
    recoverable_itc = itc_at_risk * 0.85 # Mocked calculation for UI
    
    import datetime
    now = datetime.datetime.utcnow().isoformat()
    
    timeline = [
        {"id": "t1", "timestamp": now, "title": "Reconciliation Engine Started", "description": "Automated matching initiated for Q3."}
    ]
    
    current_tasks = [
        {"id": "tsk1", "title": "GSTR-2B Cross-check", "progress": 85, "status": "processing"}
    ]
    
    return MissionSummary(
        totalVendors=total_vendors,
        highRiskVendors=high_risk_vendors,
        activeCases=active_cases,
        pendingApprovals=pending_approvals,
        itcAtRisk=itc_at_risk,
        recoverableItc=recoverable_itc,
        casesResolved=cases_resolved,
        systemHealth=98,
        timeline=timeline,
        currentTasks=current_tasks
    )

@router.get("/knowledge-graph", response_model=KnowledgeGraphData)
async def get_knowledge_graph(db: AsyncSession = Depends(get_db)):
    nodes = []
    edges = []
    
    # Fetch vendors and cases
    vendors = (await db.execute(select(Vendor))).scalars().all()
    cases = (await db.execute(select(ComplianceCase))).scalars().all()
    
    for v in vendors:
        nodes.append(KnowledgeGraphNode(
            id=f"vendor_{v.id}",
            type="vendor",
            label=v.name,
            data={"gstin": v.gstin, "risk_score": v.risk_score}
        ))
        
    for c in cases:
        nodes.append(KnowledgeGraphNode(
            id=f"case_{c.id}",
            type="compliance_case",
            label=c.case_number,
            data={"priority": c.priority.value, "amount": c.itc_amount}
        ))
        edges.append(KnowledgeGraphEdge(
            id=f"e_{c.id}_{c.vendor_id}",
            source=f"case_{c.id}",
            target=f"vendor_{c.vendor_id}",
            relation="involves"
        ))
        
    return KnowledgeGraphData(nodes=nodes, edges=edges)
