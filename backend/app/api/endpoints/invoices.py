from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.db.session import get_db
from app.models.invoice import Invoice
from app.schemas.invoice import InvoiceResponse
from sqlalchemy.orm import selectinload

router = APIRouter()

@router.get("", response_model=list[InvoiceResponse])
async def list_invoices(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Invoice).options(selectinload(Invoice.vendor)))
    invoices = result.scalars().all()
    for inv in invoices:
        inv.vendorName = inv.vendor.name if inv.vendor else None
    return invoices
