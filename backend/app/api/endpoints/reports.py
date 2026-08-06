from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

router = APIRouter()

class ReportRequest(BaseModel):
    type: str

class ReportSection(BaseModel):
    heading: str
    body: str

class ReportResult(BaseModel):
    type: str
    title: str
    generatedAt: datetime
    content: str
    sections: List[ReportSection]

@router.post("/generate", response_model=ReportResult)
async def generate_report(req: ReportRequest):
    # Generating beautiful dummy reports for demo purposes!
    title = req.type.replace('_', ' ').title()
    content = ""
    sections = []
    
    if req.type == "executive_summary":
        content = "This Executive Summary provides a high-level overview of your organization's ITC risk exposure and recent compliance activities across the entire vendor ecosystem."
        sections = [
            ReportSection(heading="Key Metrics", body="• Total ITC at Risk: ₹22,500.00\n• Recoverable ITC: ₹19,125.00\n• Active Compliance Cases: 2\n• High-Risk Vendors: 2 (Acme Corp, Global Trading)"),
            ReportSection(heading="Risk Exposure Analysis", body="The primary driver for ITC at risk is unmatched invoices in GSTR-2B, specifically from vendors failing to file on time. Acme Corp contributes to 80% of the critical risk exposure (₹18,000.00). Strict payment controls are recommended."),
            ReportSection(heading="AI Strategy Recommendation", body="Our machine learning models predict a 85% probability of full recovery if automated legal notices are dispatched within the next 48 hours. Implementing ERP payment blocks has proven 3x more effective for vendors like Acme Corp.")
        ]
    elif req.type == "risk_report":
        content = "Detailed Risk Breakdown of the vendor supply chain and financial exposure."
        sections = [
            ReportSection(heading="Top At-Risk Vendors", body="1. Acme Corp (GSTIN: 27AADCB2230M1Z2)\n   - Risk Score: 85/100\n   - Historical Compliance: 40%\n   - Pending Invoices: 1 (Critical)\n\n2. Global Trading (GSTIN: 07AABCG1122P1Z9)\n   - Risk Score: 60/100\n   - Historical Compliance: 65%\n   - Pending Invoices: 1 (Medium)"),
            ReportSection(heading="Systemic Anomalies", body="The reconciliation engine detected a pattern of delayed filings from Acme Corp spanning the last 3 tax periods. The AI strongly advises transitioning 40% of their order volume to compliant alternatives (e.g., TechFlow India) to mitigate supply chain disruption."),
            ReportSection(heading="Projected Financial Impact", body="If the current mismatch rate continues unabated, projected working capital blockage will exceed ₹150,000.00 by Q4. Immediate enforcement of the recommended ERP payment blocks is advised.")
        ]
    else:
        content = "Audit-Ready Log of Automated Enforcement and AI Operations."
        sections = [
            ReportSection(heading="Case Actions Log", body="[COMPLETED] Auto-Notice Sent: Dispatched to finance@acmecorp.com on August 4th.\n[COMPLETED] Clarification Requested: Sent to Global Trading on August 5th.\n[PENDING] ERP Block: Payment hold in SAP for Vendor Acme Corp pending manual approval."),
            ReportSection(heading="Compliance Case CAS-2026-8921", body="Vendor: Acme Corp\nAmount: ₹18,000.00\nAI Diagnosis: Vendor filed GSTR-1 late. \nAI Action: Recommended strict payment hold and escalated to critical priority."),
            ReportSection(heading="Compliance Case CAS-2026-8922", body="Vendor: Global Trading\nAmount: ₹4,500.00\nAI Diagnosis: Value mismatch between GSTR-1 and GSTR-2B. \nAI Action: Requested clarification and issued automated reminder.")
        ]

    return ReportResult(
        type=req.type,
        title=title,
        generatedAt=datetime.now(),
        content=content,
        sections=sections
    )
