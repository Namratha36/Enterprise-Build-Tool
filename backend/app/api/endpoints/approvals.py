from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from datetime import datetime

from app.db.session import get_db
from app.models.dashboard import Approval, ApprovalStatus
from app.schemas.dashboard import ApprovalResponse, ApprovalDecision

router = APIRouter()

@router.get("", response_model=list[ApprovalResponse])
async def list_approvals(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Approval).order_by(Approval.requested_at.desc()))
    return result.scalars().all()

@router.post("/{id}/decision", response_model=ApprovalResponse)
async def decide_approval(id: int, decision_in: ApprovalDecision, db: AsyncSession = Depends(get_db)):
    approval = await db.get(Approval, id)
    if not approval:
        raise HTTPException(status_code=404, detail="Approval not found")
    
    status_map = {
        "approve": ApprovalStatus.approved,
        "reject": ApprovalStatus.rejected,
        "modify": ApprovalStatus.modified
    }
    
    if decision_in.decision not in status_map:
        raise HTTPException(status_code=400, detail="Invalid decision")
        
    approval.status = status_map[decision_in.decision]
    approval.notes = decision_in.notes
    approval.decided_at = datetime.utcnow()
    
    await db.commit()
    await db.refresh(approval)
    return approval
