import { db, vendorsTable, invoicesTable, complianceCasesTable, caseActionsTable, approvalsTable, alertsTable } from "@workspace/db";
import { logger } from "./logger";

interface VendorSeed {
  name: string;
  gstin: string;
  riskScore: number;
  complianceScore: number;
  historicalBehavior: string;
  recoveryProbability: number;
  avgResponseTimeDays: number;
  status: "compliant" | "at_risk" | "high_risk";
}

const VENDOR_SEEDS: VendorSeed[] = [
  {
    name: "Shreeji Steel Traders",
    gstin: "27ABCDE1234F1Z5",
    riskScore: 82,
    complianceScore: 41,
    historicalBehavior:
      "Filed GSTR-1 late in 5 of the last 6 periods. Two prior ITC mismatches resolved only after escalation.",
    recoveryProbability: 38,
    avgResponseTimeDays: 14.5,
    status: "high_risk",
  },
  {
    name: "Vishal Polymers Pvt Ltd",
    gstin: "24AABCV5678G1Z2",
    riskScore: 74,
    complianceScore: 52,
    historicalBehavior:
      "Consistently under-reports outward supplies in GSTR-1 relative to e-way bill volume.",
    recoveryProbability: 45,
    avgResponseTimeDays: 11.2,
    status: "high_risk",
  },
  {
    name: "Nirmal Auto Components",
    gstin: "29AACCN4321H1ZQ",
    riskScore: 61,
    complianceScore: 63,
    historicalBehavior:
      "Occasional invoice number formatting mismatches; resolves quickly once notified.",
    recoveryProbability: 71,
    avgResponseTimeDays: 4.8,
    status: "at_risk",
  },
  {
    name: "Sundaram Logistics Solutions",
    gstin: "33AAACS9988K1Z1",
    riskScore: 55,
    complianceScore: 68,
    historicalBehavior:
      "Generally compliant, but reversal timing on credit notes is frequently delayed.",
    recoveryProbability: 66,
    avgResponseTimeDays: 6.1,
    status: "at_risk",
  },
  {
    name: "Kalyani Textiles & Exports",
    gstin: "19AAGCK7788L1ZR",
    riskScore: 47,
    complianceScore: 74,
    historicalBehavior:
      "One historical ITC mismatch, resolved within a single cycle after reminder.",
    recoveryProbability: 78,
    avgResponseTimeDays: 3.4,
    status: "at_risk",
  },
  {
    name: "Bharat Precision Engineering",
    gstin: "07AAFCB6655M1Z9",
    riskScore: 18,
    complianceScore: 94,
    historicalBehavior:
      "No mismatches in the last four filing periods. Responds to reminders within a day.",
    recoveryProbability: 96,
    avgResponseTimeDays: 1.1,
    status: "compliant",
  },
  {
    name: "Meridian Chemicals Ltd",
    gstin: "23AABCM3344N1Z8",
    riskScore: 23,
    complianceScore: 91,
    historicalBehavior:
      "Strong filing discipline. Rare mismatches limited to rounding differences.",
    recoveryProbability: 92,
    avgResponseTimeDays: 1.8,
    status: "compliant",
  },
  {
    name: "Om Sai Industrial Supplies",
    gstin: "27AABFO2211P1Z4",
    riskScore: 68,
    complianceScore: 55,
    historicalBehavior:
      "Vendor disputes reconciliation findings frequently; requires documentation before acting.",
    recoveryProbability: 42,
    avgResponseTimeDays: 12.7,
    status: "high_risk",
  },
  {
    name: "Ganges Pharma Distribution",
    gstin: "09AADCG5566Q1Z3",
    riskScore: 39,
    complianceScore: 80,
    historicalBehavior: "Minor timing mismatches around quarter-end filings only.",
    recoveryProbability: 83,
    avgResponseTimeDays: 2.9,
    status: "at_risk",
  },
  {
    name: "Coral Bay Marine Exports",
    gstin: "32AAECC8899R1Z6",
    riskScore: 12,
    complianceScore: 97,
    historicalBehavior: "Model vendor. Zero mismatches on record.",
    recoveryProbability: 98,
    avgResponseTimeDays: 0.6,
    status: "compliant",
  },
  {
    name: "Rajlaxmi Cement & Concrete",
    gstin: "22AABCR1122S1Z0",
    riskScore: 88,
    complianceScore: 33,
    historicalBehavior:
      "Highest outstanding ITC exposure in portfolio. Non-responsive to two prior reminders.",
    recoveryProbability: 29,
    avgResponseTimeDays: 19.3,
    status: "high_risk",
  },
  {
    name: "Everest Cold Chain Pvt Ltd",
    gstin: "06AACCE4433T1Z7",
    riskScore: 51,
    complianceScore: 66,
    historicalBehavior:
      "Seasonal filing delays around monsoon quarter, otherwise steady.",
    recoveryProbability: 61,
    avgResponseTimeDays: 7.5,
    status: "at_risk",
  },
];

const CASE_NARRATIVES = [
  "AI cross-referenced GSTR-2B against vendor GSTR-1 and detected the outward supply was never reported by the vendor.",
  "Invoice appears in purchase register and GSTR-2B but is absent from vendor's filed GSTR-1 for the period.",
  "Taxable value reported in GSTR-3B summary does not reconcile with the sum of matched GSTR-2B line items.",
  "Vendor filed the invoice a period late, causing a temporary ITC block until the return catches up.",
  "Duplicate invoice number detected across two filing periods from the same vendor, requiring manual verification.",
  "GSTIN on the invoice does not match the GSTIN registered against this vendor in the vendor master.",
];

const RECOVERY_PLANS = [
  "Send a formal reconciliation notice to the vendor with the specific invoice reference, request amendment in their next GSTR-1, and monitor for filing confirmation before closing.",
  "Escalate to vendor's finance contact directly, request a credit note or amendment, and hold the ITC claim until resolved to avoid a departmental notice.",
  "Since this is a timing mismatch expected to self-resolve, schedule a follow-up check after the next filing cycle and monitor GSTR-2B automatically.",
  "File a request for amendment through the vendor's compliance officer, referencing the exact invoice and tax period, with a 7-day response window.",
  "Flag for audit documentation and prepare a standalone reversal entry if the vendor does not respond within the escalation window.",
];

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function daysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export async function seedDatabaseIfEmpty(): Promise<void> {
  const existing = await db.select({ id: vendorsTable.id }).from(vendorsTable).limit(1);
  if (existing.length > 0) {
    logger.info("Database already seeded, skipping seed");
    return;
  }

  logger.info("Seeding GraphGST AI demo dataset...");

  const vendors = await db.insert(vendorsTable).values(VENDOR_SEEDS).returning();

  const invoicesToInsert: (typeof invoicesTable.$inferInsert)[] = [];
  let invoiceCounter = 100000;

  for (const vendor of vendors) {
    const invoiceCount = 3 + (vendor.id % 3);
    for (let i = 0; i < invoiceCount; i++) {
      invoiceCounter += 1;
      const taxableValue = 40000 + ((vendor.id * 3691 + i * 5231) % 900000);
      const gstAmount = Math.round(taxableValue * 0.18 * 100) / 100;
      const itcAmount = Math.round(gstAmount * 100) / 100;
      const isMismatched = vendor.riskScore > 45 && i % 2 === 0;
      invoicesToInsert.push({
        invoiceNumber: `INV-${invoiceCounter}`,
        vendorId: vendor.id,
        source: i % 3 === 0 ? "gstr1" : i % 3 === 1 ? "gstr2b" : "gstr3b",
        invoiceDate: daysAgo(20 + i * 9),
        taxableValue,
        gstAmount,
        itcAmount,
        matched: !isMismatched,
        mismatchReason: isMismatched ? pick(CASE_NARRATIVES, vendor.id + i) : null,
      });
    }
  }

  const invoices = await db.insert(invoicesTable).values(invoicesToInsert).returning();

  const mismatchedInvoices = invoices.filter((inv) => !inv.matched);
  const priorities: Array<"low" | "medium" | "high" | "critical"> = [
    "low",
    "medium",
    "high",
    "critical",
  ];
  const statuses: Array<
    "queued" | "planning" | "executing" | "waiting" | "escalated" | "resolved"
  > = ["queued", "planning", "executing", "waiting", "escalated", "resolved"];
  const owners = ["AI Agent", "Priya Nair (CA)", "Arjun Mehta (Finance)", "AI Agent"];

  let caseCounter = 1000;
  const casesToInsert: (typeof complianceCasesTable.$inferInsert)[] = [];

  for (let i = 0; i < mismatchedInvoices.length; i++) {
    const inv = mismatchedInvoices[i];
    const vendor = vendors.find((v) => v.id === inv.vendorId)!;
    caseCounter += 1;
    const status = pick(statuses, i);
    const priority: "low" | "medium" | "high" | "critical" =
      vendor.riskScore > 75
        ? "critical"
        : vendor.riskScore > 55
          ? "high"
          : vendor.riskScore > 35
            ? "medium"
            : "low";
    casesToInsert.push({
      caseNumber: `CASE-${caseCounter}`,
      vendorId: vendor.id,
      invoiceId: inv.id,
      itcAmount: inv.itcAmount,
      priority,
      status,
      recoveryPlan: pick(RECOVERY_PLANS, i),
      dueDate: daysFromNow(5 + (i % 10)),
      owner: pick(owners, i),
      confidenceScore: Math.max(35, 95 - vendor.riskScore + (i % 10)),
      businessImpact: `Blocks ${Math.round(inv.itcAmount).toLocaleString("en-IN")} in ITC from being claimed this filing cycle, and if unresolved before the annual return deadline, this credit may lapse permanently.`,
    });
  }

  const cases = await db.insert(complianceCasesTable).values(casesToInsert).returning();

  const actionTypes: Array<
    | "draft_email"
    | "schedule_reminder"
    | "generate_audit_report"
    | "request_approval"
    | "escalate_vendor"
    | "track_progress"
  > = [
    "draft_email",
    "schedule_reminder",
    "generate_audit_report",
    "request_approval",
    "escalate_vendor",
    "track_progress",
  ];
  const actionStatuses: Array<"pending" | "in_progress" | "completed"> = [
    "pending",
    "in_progress",
    "completed",
  ];

  const actionsToInsert: (typeof caseActionsTable.$inferInsert)[] = [];
  for (const c of cases) {
    const vendor = vendors.find((v) => v.id === c.vendorId)!;
    const actionCount = 1 + (c.id % 3);
    for (let i = 0; i < actionCount; i++) {
      const type = pick(actionTypes, c.id + i);
      const title =
        type === "draft_email"
          ? `Draft reconciliation email to ${vendor.name}`
          : type === "schedule_reminder"
            ? `Schedule follow-up reminder for ${c.caseNumber}`
            : type === "generate_audit_report"
              ? `Generate audit trail for ${c.caseNumber}`
              : type === "request_approval"
                ? `Request approval to escalate ${c.caseNumber}`
                : type === "escalate_vendor"
                  ? `Escalate ${vendor.name} to compliance officer`
                  : `Track resolution progress on ${c.caseNumber}`;
      const content =
        type === "draft_email"
          ? `Subject: ITC Reconciliation Required - ${c.caseNumber}\n\nDear ${vendor.name} team,\n\nOur reconciliation engine flagged invoice tied to case ${c.caseNumber} as unmatched in your GSTR-1 filing. This is blocking ${Math.round(c.itcAmount).toLocaleString("en-IN")} in Input Tax Credit. Please amend or confirm within 7 days.\n\nRegards,\nGraphGST AI Compliance Desk`
          : type === "schedule_reminder"
            ? `Reminder scheduled for ${c.dueDate} if no vendor response is received on ${c.caseNumber}.`
            : type === "generate_audit_report"
              ? `Audit trail compiled for ${c.caseNumber}: invoice mismatch detected, vendor notified, recovery plan logged, confidence score ${c.confidenceScore}.`
              : type === "request_approval"
                ? `Recommending escalation of ${c.caseNumber} to compliance officer given vendor risk score of ${vendor.riskScore}.`
                : type === "escalate_vendor"
                  ? `${vendor.name} has not responded within the standard window. Recommending escalation to compliance officer for ${c.caseNumber}.`
                  : `Monitoring ${c.caseNumber}: current status is ${c.status}, next automated check-in scheduled.`;
      actionsToInsert.push({
        caseId: c.id,
        type,
        status: pick(actionStatuses, c.id + i * 2),
        title,
        content,
      });
    }
  }

  const actions = await db.insert(caseActionsTable).values(actionsToInsert).returning();

  const approvalCandidates = actions.filter(
    (a) => a.type === "request_approval" || a.type === "escalate_vendor",
  );
  const approvalStatuses: Array<"pending" | "approved" | "rejected" | "modified"> = [
    "pending",
    "pending",
    "approved",
    "modified",
    "rejected",
  ];

  const approvalsToInsert: (typeof approvalsTable.$inferInsert)[] = [];
  for (let i = 0; i < approvalCandidates.length; i++) {
    const action = approvalCandidates[i];
    const relatedCase = cases.find((c) => c.id === action.caseId)!;
    const vendor = vendors.find((v) => v.id === relatedCase.vendorId)!;
    const status = pick(approvalStatuses, i);
    approvalsToInsert.push({
      actionId: action.id,
      caseId: relatedCase.id,
      title: action.title,
      summary: `AI recommends ${action.type === "escalate_vendor" ? "escalating" : "requesting formal approval for"} ${relatedCase.caseNumber} involving ${vendor.name}, with ${Math.round(relatedCase.itcAmount).toLocaleString("en-IN")} in ITC at stake.`,
      aiReasoning: `Vendor risk score is ${vendor.riskScore}/100 with a historical recovery probability of ${vendor.recoveryProbability}%. ${vendor.historicalBehavior} Based on this pattern, direct escalation carries a higher expected recovery rate than a further wait cycle.`,
      status,
      decidedAt: status === "pending" ? null : new Date(),
      notes: status === "rejected" ? "Wait one more cycle before escalating; vendor has a pending response." : status === "modified" ? "Approved with a softer tone in the outbound communication." : null,
    });
  }

  await db.insert(approvalsTable).values(approvalsToInsert);

  const alertsToInsert: (typeof alertsTable.$inferInsert)[] = [];
  const highRiskVendors = vendors.filter((v) => v.status === "high_risk");
  for (const v of highRiskVendors) {
    alertsToInsert.push({
      type: "high_risk_vendor",
      severity: "critical",
      message: `${v.name} has been reclassified as high risk (risk score ${v.riskScore}). Recovery probability has dropped to ${v.recoveryProbability}%.`,
      relatedVendorId: v.id,
      relatedCaseId: null,
      read: false,
    });
  }
  const pendingApprovalsForAlerts = approvalsToInsert.filter((a) => a.status === "pending");
  for (const a of pendingApprovalsForAlerts.slice(0, 4)) {
    alertsToInsert.push({
      type: "approval_required",
      severity: "warning",
      message: `${a.title} is awaiting your decision.`,
      relatedCaseId: a.caseId,
      relatedVendorId: null,
      read: false,
    });
  }
  for (const c of cases.filter((c) => c.status !== "resolved").slice(0, 5)) {
    alertsToInsert.push({
      type: "deadline_approaching",
      severity: "warning",
      message: `${c.caseNumber} is due on ${c.dueDate}. ITC of ${Math.round(c.itcAmount).toLocaleString("en-IN")} remains blocked.`,
      relatedCaseId: c.id,
      relatedVendorId: c.vendorId,
      read: false,
    });
  }
  for (const c of cases.filter((c) => c.status === "resolved").slice(0, 3)) {
    alertsToInsert.push({
      type: "case_resolved",
      severity: "info",
      message: `${c.caseNumber} has been resolved. ${Math.round(c.itcAmount).toLocaleString("en-IN")} in ITC recovered.`,
      relatedCaseId: c.id,
      relatedVendorId: c.vendorId,
      read: true,
    });
  }
  await db.insert(alertsTable).values(alertsToInsert);

  logger.info(
    {
      vendors: vendors.length,
      invoices: invoices.length,
      cases: cases.length,
      actions: actions.length,
      approvals: approvalsToInsert.length,
      alerts: alertsToInsert.length,
    },
    "Seed complete",
  );
}
