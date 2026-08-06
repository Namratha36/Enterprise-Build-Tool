from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.db.session import get_db
from app.models.dashboard import Alert
from app.schemas.dashboard import AlertResponse

router = APIRouter()

@router.get("", response_model=list[AlertResponse])
async def list_alerts(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Alert).order_by(Alert.created_at.desc()))
    return result.scalars().all()

@router.patch("/{id}/read", response_model=AlertResponse)
async def mark_alert_read(id: int, db: AsyncSession = Depends(get_db)):
    alert = await db.get(Alert, id)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.read = True
    await db.commit()
    await db.refresh(alert)
    return alert
