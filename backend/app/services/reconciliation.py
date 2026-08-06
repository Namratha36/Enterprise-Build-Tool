import logging
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import or_, and_
from datetime import datetime, timedelta

from app.models.invoice import Invoice, InvoiceSource
from app.models.case import ComplianceCase, CasePriority, CaseStatus

logger = logging.getLogger(__name__)

async def run_reconciliation(db: AsyncSession):
    """
    Match GSTR2B (Portal) invoices with GSTR1/3B (Sales/Internal) invoices.
    For missing or mismatched invoices, generate compliance cases.
    """
    logger.info("Starting GST Reconciliation Engine")
    
    # Simple reconciliation: Find GSTR2B invoices that don't have a matching GSTR1 invoice
    # based on invoice number and vendor id.
    
    # 1. Fetch all GSTR2B invoices
    result_2b = await db.execute(select(Invoice).where(Invoice.source == InvoiceSource.gstr2b))
    invoices_2b = result_2b.scalars().all()
    
    # 2. Fetch all GSTR1 invoices
    result_1 = await db.execute(select(Invoice).where(Invoice.source == InvoiceSource.gstr1))
    invoices_1 = result_1.scalars().all()
    
    # Index GSTR1 for quick lookup
    gstr1_map = {(inv.vendor_id, inv.invoice_number): inv for inv in invoices_1}
    
    mismatches = 0
    cases_created = 0
    itc_at_risk = 0.0
    
    for inv_2b in invoices_2b:
        key = (inv_2b.vendor_id, inv_2b.invoice_number)
        match = gstr1_map.get(key)
        
        mismatch_reason = None
        if not match:
            mismatch_reason = "Missing in GSTR-1"
        elif abs(match.taxable_value - inv_2b.taxable_value) > 1.0:
            mismatch_reason = "Taxable Value Mismatch"
        elif abs(match.gst_amount - inv_2b.gst_amount) > 1.0:
            mismatch_reason = "GST Amount Mismatch"
            
        if mismatch_reason:
            mismatches += 1
            inv_2b.matched = False
            inv_2b.mismatch_reason = mismatch_reason
            
            # Create a case for this mismatch
            # Check if case already exists
            existing_case_result = await db.execute(
                select(ComplianceCase).where(ComplianceCase.invoice_id == inv_2b.id)
            )
            if not existing_case_result.scalars().first():
                priority = CasePriority.high if inv_2b.itc_amount > 10000 else CasePriority.medium
                new_case = ComplianceCase(
                    case_number=f"CASE-{uuid.uuid4().hex[:8].upper()}",
                    vendor_id=inv_2b.vendor_id,
                    invoice_id=inv_2b.id,
                    itc_amount=inv_2b.itc_amount,
                    priority=priority,
                    status=CaseStatus.queued,
                    recovery_plan="Awaiting AI generation",
                    due_date=datetime.now().date() + timedelta(days=7),
                    owner="System",
                    confidence_score=90,
                    business_impact=f"Potential ITC loss of ₹{inv_2b.itc_amount}"
                )
                db.add(new_case)
                cases_created += 1
                itc_at_risk += inv_2b.itc_amount
        else:
            inv_2b.matched = True
            inv_2b.mismatch_reason = None
            if match:
                match.matched = True
                match.mismatch_reason = None
                
    await db.commit()
    
    return {
        "invoicesProcessed": len(invoices_2b) + len(invoices_1),
        "mismatchesFound": mismatches,
        "casesCreated": cases_created,
        "itcAtRisk": itc_at_risk
    }
