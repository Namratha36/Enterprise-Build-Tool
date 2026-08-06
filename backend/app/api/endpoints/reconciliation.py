from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
import logging

from app.db.session import get_db
from app.services.reconciliation import run_reconciliation

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/run")
async def trigger_reconciliation(db: AsyncSession = Depends(get_db)):
    result = await run_reconciliation(db)
    return result
