from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload

from app.db.session import get_db
from app.models.dashboard import CaseAction, ActionStatus
from app.schemas.dashboard import ActionResponse, ActionStatusUpdate

router = APIRouter()

@router.get("", response_model=list[ActionResponse])
async def list_actions(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(CaseAction).options(selectinload(CaseAction.case)))
    actions = result.scalars().all()
    for a in actions:
        a.case_number = a.case.case_number if a.case else "N/A"
    return actions

@router.patch("/{id}/status", response_model=ActionResponse)
async def update_action_status(id: int, update: ActionStatusUpdate, db: AsyncSession = Depends(get_db)):
    action = await db.get(CaseAction, id)
    if not action:
        raise HTTPException(status_code=404, detail="Action not found")
    action.status = update.status
    await db.commit()
    await db.refresh(action)
    
    # Load case for response
    result = await db.execute(select(CaseAction).options(selectinload(CaseAction.case)).where(CaseAction.id == id))
    full_action = result.scalars().first()
    full_action.case_number = full_action.case.case_number if full_action.case else "N/A"
    return full_action
