import asyncio
from datetime import datetime, timedelta, date
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker

from app.db.session import engine, AsyncSessionLocal
from app.models.vendor import Vendor, VendorStatus
from app.models.invoice import Invoice, InvoiceSource
from app.models.case import ComplianceCase, CasePriority, CaseStatus
from app.models.dashboard import CaseAction, ActionType, ActionStatus, Approval, ApprovalStatus, Alert, AlertType, AlertSeverity

from sqlalchemy import delete

async def seed_data():
    async with AsyncSessionLocal() as db:
        # Clear existing data
        await db.execute(delete(Alert))
        await db.execute(delete(Approval))
        await db.execute(delete(CaseAction))
        await db.execute(delete(ComplianceCase))
        await db.execute(delete(Invoice))
        await db.execute(delete(Vendor))
        await db.commit()

        # Create Vendors
        v1 = Vendor(name="Acme Corp", gstin="27AADCB2230M1Z2", risk_score=85, compliance_score=40, historical_behavior="Poor", recovery_probability=30, avg_response_time_days=14.5, status=VendorStatus.high_risk)
        v2 = Vendor(name="TechFlow India", gstin="29AAACT4321N1Z5", risk_score=20, compliance_score=95, historical_behavior="Excellent", recovery_probability=90, avg_response_time_days=1.2, status=VendorStatus.compliant)
        v3 = Vendor(name="Global Trading", gstin="07AABCG1122P1Z9", risk_score=60, compliance_score=65, historical_behavior="Moderate", recovery_probability=60, avg_response_time_days=5.0, status=VendorStatus.at_risk)
        
        db.add_all([v1, v2, v3])
        await db.commit()
        await db.refresh(v1)
        await db.refresh(v2)
        await db.refresh(v3)

        # Create Invoices
        inv_date = date.today() - timedelta(days=10)
        i1 = Invoice(invoice_number="INV-2026-001", vendor_id=v1.id, source=InvoiceSource.gstr1, invoice_date=inv_date, taxable_value=100000.0, gst_amount=18000.0, itc_amount=18000.0, matched=False, mismatch_reason="Missing in GSTR-2B")
        i2 = Invoice(invoice_number="INV-2026-002", vendor_id=v3.id, source=InvoiceSource.gstr1, invoice_date=inv_date, taxable_value=50000.0, gst_amount=9000.0, itc_amount=4500.0, matched=False, mismatch_reason="Amount Mismatch")
        i3 = Invoice(invoice_number="INV-2026-003", vendor_id=v2.id, source=InvoiceSource.gstr1, invoice_date=inv_date, taxable_value=25000.0, gst_amount=4500.0, itc_amount=4500.0, matched=True)
        
        db.add_all([i1, i2, i3])
        await db.commit()
        await db.refresh(i1)
        await db.refresh(i2)

        # Create Cases
        c1 = ComplianceCase(
            case_number="CAS-2026-8921",
            vendor_id=v1.id,
            invoice_id=i1.id,
            itc_amount=18000.0,
            priority=CasePriority.critical,
            status=CaseStatus.queued,
            recovery_plan="1. Issue formal legal notice\n2. Block future payments\n3. Notify GST authorities if unresolved within 7 days",
            due_date=date.today() + timedelta(days=3),
            owner="AI Agent Alpha",
            confidence_score=92,
            business_impact="Critical risk of ITC loss. High exposure on Rs 18,000."
        )
        c2 = ComplianceCase(
            case_number="CAS-2026-8922",
            vendor_id=v3.id,
            invoice_id=i2.id,
            itc_amount=4500.0,
            priority=CasePriority.medium,
            status=CaseStatus.executing,
            recovery_plan="1. Send automated email reminder\n2. Wait 3 days for response\n3. Escalate to account manager",
            due_date=date.today() + timedelta(days=7),
            owner="AI Agent Beta",
            confidence_score=78,
            business_impact="Medium risk. Vendor historically resolves within 5 days."
        )
        db.add_all([c1, c2])
        await db.commit()
        await db.refresh(c1)
        await db.refresh(c2)

        # Create Actions
        a1 = CaseAction(case_id=c1.id, type=ActionType.draft_email, status=ActionStatus.completed, title="Initial Notice Sent", content="Email dispatched to finance@acmecorp.com regarding missing invoice INV-2026-001 in GSTR-2B.")
        a2 = CaseAction(case_id=c1.id, type=ActionType.request_approval, status=ActionStatus.pending, title="Block ERP Payments", content="Initiating payment hold in SAP for Vendor Acme Corp until GSTR-2B is filed.")
        a3 = CaseAction(case_id=c2.id, type=ActionType.draft_email, status=ActionStatus.completed, title="Clarification Requested", content="Email sent to Global Trading to clarify amount mismatch on INV-2026-002.")
        
        db.add_all([a1, a2, a3])
        await db.commit()
        await db.refresh(a2)

        # Create Approvals
        app1 = Approval(
            action_id=a2.id,
            case_id=c1.id,
            title="Authorize ERP Payment Block",
            summary="Block payments to Acme Corp due to critical ITC mismatch of Rs 18,000.",
            ai_reasoning="Vendor has a poor historical compliance record (40/100) and hasn't responded to the initial notice. Blocking payments is the standard operating procedure to prevent financial loss.",
            status=ApprovalStatus.pending
        )
        db.add(app1)
        
        # Create Alerts
        alt1 = Alert(type=AlertType.high_risk_vendor, severity=AlertSeverity.critical, message="Critical mismatch detected for Acme Corp (Rs 18,000).", related_case_id=c1.id, related_vendor_id=v1.id)
        alt2 = Alert(type=AlertType.approval_required, severity=AlertSeverity.warning, message="Pending approval to block ERP payments for Acme Corp.", related_case_id=c1.id, related_vendor_id=v1.id)
        alt3 = Alert(type=AlertType.high_risk_vendor, severity=AlertSeverity.warning, message="Global Trading risk score increased to 60 due to recent mismatches.", related_vendor_id=v3.id)
        db.add_all([alt1, alt2, alt3])

        await db.commit()
        print("Database successfully seeded with demo data!")

if __name__ == "__main__":
    asyncio.run(seed_data())
