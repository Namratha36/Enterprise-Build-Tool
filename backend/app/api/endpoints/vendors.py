from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.db.session import get_db
from app.models.vendor import Vendor
from app.schemas.vendor import VendorResponse

router = APIRouter()

@router.get("", response_model=list[VendorResponse])
async def list_vendors(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Vendor))
    return result.scalars().all()

@router.get("/{id}", response_model=VendorResponse)
async def get_vendor(id: int, db: AsyncSession = Depends(get_db)):
    vendor = await db.get(Vendor, id)
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    return vendor
