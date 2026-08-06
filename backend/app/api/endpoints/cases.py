from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload

from app.db.session import get_db
from app.models.case import ComplianceCase
from app.schemas.case import CaseResponse
from pydantic import BaseModel

router = APIRouter()

class CaseStatusUpdate(BaseModel):
    status: str

@router.get("", response_model=list[CaseResponse])
async def list_cases(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(ComplianceCase).options(selectinload(ComplianceCase.vendor)))
    cases = result.scalars().all()
    # Populate vendorName manually since schema expects it
    for c in cases:
        c.vendorName = c.vendor.name if c.vendor else None
        c.caseNumber = c.case_number # ensure mapping
    return cases

@router.get("/{id}", response_model=CaseResponse)
async def get_case(id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(ComplianceCase).options(selectinload(ComplianceCase.vendor)).where(ComplianceCase.id == id))
    case = result.scalars().first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    case.vendorName = case.vendor.name if case.vendor else None
    return case

@router.patch("/{id}/status", response_model=CaseResponse)
async def update_case_status(id: int, update: CaseStatusUpdate, db: AsyncSession = Depends(get_db)):
    case = await db.get(ComplianceCase, id)
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    case.status = update.status
    await db.commit()
    await db.refresh(case)
    return await get_case(id, db)
