import { and, desc, eq, isNull, ne, sql } from "drizzle-orm";
import {
  db,
  vendorsTable,
  invoicesTable,
  complianceCasesTable,
  caseActionsTable,
  approvalsTable,
  type Vendor,
  type Invoice,
  type ComplianceCase,
  type CaseAction,
  type Approval,
} from "@workspace/db";

export const inr = (n: number): string =>
  Math.round(n).toLocaleString("en-IN");

// ---------------------------------------------------------------------------
// Mission control
// ---------------------------------------------------------------------------

export async function computeMissionSummary() {
  const [vendors, cases, approvals, actions] = await Promise.all([
    db.select().from(vendorsTable),
    db.select().from(complianceCasesTable),
    db.select().from(approvalsTable),
    db
      .select()
      .from(caseActionsTable)
      .orderBy(desc(caseActionsTable.createdAt))
      .limit(20),
  ]);

  const activeCases = cases.filter((c) => c.status !== "resolved");
  const resolvedCases = cases.filter((c) => c.status === "resolved");
  const itcAtRisk = activeCases.reduce((sum, c) => sum + c.itcAmount, 0);
  const recoverableItc = activeCases.reduce(
    (sum, c) => sum + c.itcAmount * (c.confidenceScore / 100),
    0,
  );
  const pendingApprovals = approvals.filter((a) => a.status === "pending");
  const highRiskVendors = vendors.filter((v) => v.status === "high_risk");

  const caseByIdMap = new Map(cases.map((c) => [c.id, c]));

  const aiActivities = actions.slice(0, 6).map((a) => {
    const relatedCase = caseByIdMap.get(a.caseId);
    return {
      id: `activity-${a.id}`,
      description: relatedCase
        ? `${a.title} (${relatedCase.caseNumber})`
        : a.title,
      timestamp: a.createdAt.toISOString(),
      status: (a.status === "completed" ? "completed" : "running") as
        | "completed"
        | "running",
    };
  });

  const timelineSeed: { id: string; timestamp: Date; title: string; description: string }[] = [];
  for (const c of cases) {
    timelineSeed.push({
      id: `case-opened-${c.id}`,
      timestamp: c.createdAt,
      title: `Opened ${c.caseNumber}`,
      description: `AI opened a compliance case for ${inr(c.itcAmount)} in ITC exposure and drafted a recovery plan.`,
    });
    if (c.status === "resolved") {
      timelineSeed.push({
        id: `case-resolved-${c.id}`,
        timestamp: c.updatedAt,
        title: `Resolved ${c.caseNumber}`,
        description: `Case closed. ${inr(c.itcAmount)} in ITC recovered.`,
      });
    }
  }
  for (const a of approvals) {
    if (a.decidedAt) {
      timelineSeed.push({
        id: `approval-${a.id}`,
        timestamp: a.decidedAt,
        title:
          a.status === "approved"
            ? `Approval granted: ${a.title}`
            : a.status === "rejected"
              ? `Approval declined: ${a.title}`
              : `Approval modified: ${a.title}`,
        description: a.summary,
      });
    }
  }
  timelineSeed.sort((x, y) => y.timestamp.getTime() - x.timestamp.getTime());
  const timeline = timelineSeed.slice(0, 8).map((t) => ({
    id: t.id,
    timestamp: t.timestamp.toISOString(),
    title: t.title,
    description: t.description,
  }));

  const inProgressActions = actions.filter((a) => a.status === "in_progress");
  const currentTasks = inProgressActions.slice(0, 5).map((a, idx) => ({
    id: `task-${a.id}`,
    title: a.title,
    status: "in_progress" as const,
    progress: 35 + ((a.id + idx) % 6) * 10,
  }));
  if (currentTasks.length === 0) {
    const pendingActions = actions.filter((a) => a.status === "pending").slice(0, 3);
    for (const a of pendingActions) {
      currentTasks.push({ id: `task-${a.id}`, title: a.title, status: "queued" as any, progress: 0 });
    }
  }

  return {
    itcAtRisk: Math.round(itcAtRisk * 100) / 100,
    recoverableItc: Math.round(recoverableItc * 100) / 100,
    pendingApprovals: pendingApprovals.length,
    activeCases: activeCases.length,
    casesResolved: resolvedCases.length,
    totalVendors: vendors.length,
    highRiskVendors: highRiskVendors.length,
    aiActivities,
    timeline,
    currentTasks,
  };
}

// ---------------------------------------------------------------------------
// Knowledge graph
// ---------------------------------------------------------------------------

interface KgNode {
  id: string;
  type: string;
  label: string;
  data: Record<string, unknown>;
}
interface KgEdge {
  id: string;
  source: string;
  target: string;
  relation: string;
}

export async function buildKnowledgeGraph(): Promise<{ nodes: KgNode[]; edges: KgEdge[] }> {
  const [vendors, invoices, cases, actions, approvals] = await Promise.all([
    db.select().from(vendorsTable),
    db.select().from(invoicesTable).where(eq(invoicesTable.matched, false)),
    db.select().from(complianceCasesTable),
    db.select().from(caseActionsTable),
    db.select().from(approvalsTable),
  ]);

  const nodes: KgNode[] = [];
  const edges: KgEdge[] = [];

  nodes.push({
    id: "buyer-1",
    type: "buyer",
    label: "Your Company (Buyer)",
    data: { role: "Recipient of record for all invoices in this workspace." },
  });

  const returnTypes = ["gstr1", "gstr2b", "gstr3b"] as const;
  for (const rt of returnTypes) {
    nodes.push({
      id: `return-${rt}`,
      type: "gst_return",
      label: rt.toUpperCase(),
      data: { description: `Filing period aggregate for ${rt.toUpperCase()}` },
    });
    edges.push({
      id: `buyer-files-${rt}`,
      source: "buyer-1",
      target: `return-${rt}`,
      relation: "files",
    });
  }

  const vendorsById = new Map(vendors.map((v) => [v.id, v]));
  for (const v of vendors) {
    nodes.push({
      id: `vendor-${v.id}`,
      type: "vendor",
      label: v.name,
      data: {
        gstin: v.gstin,
        riskScore: v.riskScore,
        complianceScore: v.complianceScore,
        status: v.status,
      },
    });
  }

  const casesByInvoiceId = new Map(cases.map((c) => [c.invoiceId, c]));
  for (const inv of invoices) {
    nodes.push({
      id: `invoice-${inv.id}`,
      type: "invoice",
      label: inv.invoiceNumber,
      data: {
        taxableValue: inv.taxableValue,
        itcAmount: inv.itcAmount,
        mismatchReason: inv.mismatchReason,
      },
    });
    edges.push({
      id: `vendor-${inv.vendorId}-issued-${inv.id}`,
      source: `vendor-${inv.vendorId}`,
      target: `invoice-${inv.id}`,
      relation: "issued",
    });
    edges.push({
      id: `invoice-${inv.id}-reported-${inv.source}`,
      source: `invoice-${inv.id}`,
      target: `return-${inv.source}`,
      relation: "reported_in",
    });
  }

  for (const c of cases) {
    nodes.push({
      id: `case-${c.id}`,
      type: "compliance_case",
      label: c.caseNumber,
      data: {
        status: c.status,
        priority: c.priority,
        itcAmount: c.itcAmount,
      },
    });
    if (c.invoiceId) {
      edges.push({
        id: `invoice-${c.invoiceId}-flagged-${c.id}`,
        source: `invoice-${c.invoiceId}`,
        target: `case-${c.id}`,
        relation: "flagged_in",
      });
    }
    edges.push({
      id: `case-${c.id}-against-vendor-${c.vendorId}`,
      source: `case-${c.id}`,
      target: `vendor-${c.vendorId}`,
      relation: "against",
    });
    if (c.status === "resolved") {
      nodes.push({
        id: `resolution-${c.id}`,
        type: "resolution",
        label: `Resolution for ${c.caseNumber}`,
        data: { itcRecovered: c.itcAmount },
      });
      edges.push({
        id: `case-${c.id}-resolved-as-${c.id}`,
        source: `case-${c.id}`,
        target: `resolution-${c.id}`,
        relation: "resolved_as",
      });
    }
  }

  const approvalsByActionId = new Map(approvals.map((a) => [a.actionId, a]));
  for (const a of actions) {
    const nodeType = a.type === "schedule_reminder" ? "reminder" : "task";
    nodes.push({
      id: `action-${a.id}`,
      type: nodeType,
      label: a.title,
      data: { status: a.status, actionType: a.type },
    });
    edges.push({
      id: `case-${a.caseId}-has-action-${a.id}`,
      source: `case-${a.caseId}`,
      target: `action-${a.id}`,
      relation: "has_action",
    });
    const approval = approvalsByActionId.get(a.id);
    if (approval) {
      nodes.push({
        id: `approval-${approval.id}`,
        type: "approval",
        label: approval.title,
        data: { status: approval.status },
      });
      edges.push({
        id: `action-${a.id}-requires-approval-${approval.id}`,
        source: `action-${a.id}`,
        target: `approval-${approval.id}`,
        relation: "requires_approval",
      });
    }
  }

  return { nodes, edges };
}

export async function getKnowledgeGraphNodeDetail(nodeId: string) {
  const graph = await buildKnowledgeGraph();
  const node = graph.nodes.find((n) => n.id === nodeId);
  if (!node) return null;

  const relationships = graph.edges
    .filter((e) => e.source === nodeId || e.target === nodeId)
    .map((e) => {
      const otherId = e.source === nodeId ? e.target : e.source;
      const other = graph.nodes.find((n) => n.id === otherId);
      const direction = e.source === nodeId ? "->" : "<-";
      return `${e.relation} ${direction} ${other?.label ?? otherId}`;
    });

  let businessImpact = "No direct financial exposure tracked for this node.";
  let currentWorkflow = "No active workflow.";

  if (node.type === "vendor") {
    const idNum = Number(node.id.replace("vendor-", ""));
    const [vendor] = await db.select().from(vendorsTable).where(eq(vendorsTable.id, idNum));
    if (vendor) {
      const vendorCases = await db
        .select()
        .from(complianceCasesTable)
        .where(eq(complianceCasesTable.vendorId, vendor.id));
      const openCases = vendorCases.filter((c) => c.status !== "resolved");
      businessImpact = `${vendor.historicalBehavior} ${openCases.length} open case(s) tied to this vendor with a combined ${inr(openCases.reduce((s, c) => s + c.itcAmount, 0))} in ITC exposure.`;
      currentWorkflow = `Vendor is classified as "${vendor.status}" with a recovery probability of ${vendor.recoveryProbability}%.`;
    }
  }
  if (node.type === "compliance_case") {
    const idNum = Number(node.id.replace("case-", ""));
    const [c] = await db.select().from(complianceCasesTable).where(eq(complianceCasesTable.id, idNum));
    if (c) {
      businessImpact = c.businessImpact;
      currentWorkflow = `Case is currently in the "${c.status}" stage of the operations board, owned by ${c.owner}, due ${c.dueDate}.`;
    }
  }
  if (node.type === "invoice") {
    const idNum = Number(node.id.replace("invoice-", ""));
    const [inv] = await db.select().from(invoicesTable).where(eq(invoicesTable.id, idNum));
    if (inv) {
      businessImpact = `${inr(inv.itcAmount)} in ITC is blocked pending resolution. ${inv.mismatchReason ?? ""}`;
      currentWorkflow = inv.matched
        ? "Invoice is matched across returns; no action required."
        : "Invoice is unmatched and linked to an active compliance case.";
    }
  }
  if (node.type === "task" || node.type === "reminder") {
    const idNum = Number(node.id.replace("action-", ""));
    const [a] = await db.select().from(caseActionsTable).where(eq(caseActionsTable.id, idNum));
    if (a) {
      businessImpact = a.content;
      currentWorkflow = `Action is currently "${a.status}".`;
    }
  }
  if (node.type === "approval") {
    const idNum = Number(node.id.replace("approval-", ""));
    const [a] = await db.select().from(approvalsTable).where(eq(approvalsTable.id, idNum));
    if (a) {
      businessImpact = a.summary;
      currentWorkflow = `Approval is currently "${a.status}". ${a.aiReasoning}`;
    }
  }
  if (node.type === "resolution") {
    businessImpact = `${inr(Number(node.data.itcRecovered ?? 0))} in ITC recovered through AI-coordinated resolution.`;
    currentWorkflow = "Case closed and archived.";
  }

  return { node, businessImpact, relationships, currentWorkflow };
}

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------

export async function generateReportContent(
  type: "executive_summary" | "risk_report" | "compliance_report",
) {
  const [vendors, cases, approvals] = await Promise.all([
    db.select().from(vendorsTable),
    db.select().from(complianceCasesTable),
    db.select().from(approvalsTable),
  ]);
  const summary = await computeMissionSummary();
  const now = new Date();

  if (type === "executive_summary") {
    const topVendors = [...vendors].sort((a, b) => b.riskScore - a.riskScore).slice(0, 3);
    const sections = [
      {
        heading: "Portfolio Overview",
        body: `GraphGST AI is currently tracking ${vendors.length} vendors and ${cases.length} compliance cases. ${inr(summary.itcAtRisk)} in Input Tax Credit is currently at risk across ${summary.activeCases} active cases, with an estimated ${inr(summary.recoverableItc)} recoverable based on historical vendor resolution behavior.`,
      },
      {
        heading: "Top Risk Concentrations",
        body: topVendors
          .map(
            (v) =>
              `${v.name} (risk score ${v.riskScore}/100, recovery probability ${v.recoveryProbability}%): ${v.historicalBehavior}`,
          )
          .join("\n\n"),
      },
      {
        heading: "Pending Decisions",
        body: `${summary.pendingApprovals} AI-recommended actions are awaiting your approval. ${summary.casesResolved} cases have been fully resolved to date.`,
      },
      {
        heading: "Recommended Next Steps",
        body: "Prioritize approvals tied to critical-priority cases first, since delayed decisions on high-risk vendors compound recovery difficulty over time. Review the Operations Board for cases sitting in \"Escalated\" for longer than 5 days.",
      },
    ];
    return {
      type,
      title: "Executive Summary",
      generatedAt: now.toISOString(),
      sections,
      content: sections.map((s) => `${s.heading}\n${s.body}`).join("\n\n"),
    };
  }

  if (type === "risk_report") {
    const ranked = [...vendors].sort((a, b) => b.riskScore - a.riskScore);
    const sections = ranked.map((v) => ({
      heading: `${v.name} — Risk Score ${v.riskScore}/100`,
      body: `GSTIN: ${v.gstin}\nCompliance score: ${v.complianceScore}/100\nRecovery probability: ${v.recoveryProbability}%\nAverage response time: ${v.avgResponseTimeDays} days\nStatus: ${v.status}\nHistorical behavior: ${v.historicalBehavior}`,
    }));
    return {
      type,
      title: "Vendor Risk Report",
      generatedAt: now.toISOString(),
      sections,
      content: sections.map((s) => `${s.heading}\n${s.body}`).join("\n\n"),
    };
  }

  const byStatus: Record<string, ComplianceCase[]> = {};
  for (const c of cases) {
    byStatus[c.status] = byStatus[c.status] ?? [];
    byStatus[c.status].push(c);
  }
  const sections = Object.entries(byStatus).map(([status, list]) => ({
    heading: `${status.charAt(0).toUpperCase()}${status.slice(1)} (${list.length})`,
    body: list
      .map(
        (c) =>
          `${c.caseNumber} — ${inr(c.itcAmount)} ITC, priority ${c.priority}, owner ${c.owner}, due ${c.dueDate}`,
      )
      .join("\n"),
  }));
  sections.push({
    heading: "Approval Activity",
    body: `${approvals.filter((a) => a.status === "approved").length} approved, ${approvals.filter((a) => a.status === "rejected").length} rejected, ${approvals.filter((a) => a.status === "modified").length} modified, ${approvals.filter((a) => a.status === "pending").length} pending.`,
  });
  return {
    type,
    title: "Compliance Report",
    generatedAt: now.toISOString(),
    sections,
    content: sections.map((s) => `${s.heading}\n${s.body}`).join("\n\n"),
  };
}

export async function exportCasesToCsv() {
  const cases = await db
    .select({
      caseNumber: complianceCasesTable.caseNumber,
      vendorName: vendorsTable.name,
      itcAmount: complianceCasesTable.itcAmount,
      priority: complianceCasesTable.priority,
      status: complianceCasesTable.status,
      owner: complianceCasesTable.owner,
      dueDate: complianceCasesTable.dueDate,
      confidenceScore: complianceCasesTable.confidenceScore,
    })
    .from(complianceCasesTable)
    .innerJoin(vendorsTable, eq(complianceCasesTable.vendorId, vendorsTable.id));

  const header = [
    "Case Number",
    "Vendor",
    "ITC Amount",
    "Priority",
    "Status",
    "Owner",
    "Due Date",
    "Confidence Score",
  ];
  const rows = cases.map((c) => [
    c.caseNumber,
    c.vendorName,
    c.itcAmount.toString(),
    c.priority,
    c.status,
    c.owner,
    c.dueDate,
    c.confidenceScore.toString(),
  ]);
  const csv = [header, ...rows]
    .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  return { fileName: `graphgst-cases-${Date.now()}.csv`, csv };
}

// ---------------------------------------------------------------------------
// Uploads + reconciliation
// ---------------------------------------------------------------------------

interface ParsedCsvRow {
  invoiceNumber: string;
  vendorName: string;
  vendorGstin: string;
  invoiceDate: string;
  taxableValue: number;
  gstAmount: number;
}

export function parseGstCsv(content: string): ParsedCsvRow[] {
  const lines = content.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const header = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const idx = (name: string) => header.indexOf(name);
  const rows: ParsedCsvRow[] = [];
  for (const line of lines.slice(1)) {
    const cells = line.split(",").map((c) => c.trim());
    const invoiceNumber = cells[idx("invoicenumber")] ?? "";
    if (!invoiceNumber) continue;
    rows.push({
      invoiceNumber,
      vendorName: cells[idx("vendorname")] ?? "Unknown Vendor",
      vendorGstin: cells[idx("vendorgstin")] ?? "UNKNOWN",
      invoiceDate: cells[idx("invoicedate")] || new Date().toISOString().slice(0, 10),
      taxableValue: Number(cells[idx("taxablevalue")] ?? 0) || 0,
      gstAmount: Number(cells[idx("gstamount")] ?? 0) || 0,
    });
  }
  return rows;
}

export async function ingestUploadRows(
  rows: ParsedCsvRow[],
  source: "gstr1" | "gstr2b" | "gstr3b",
): Promise<number> {
  let processed = 0;
  for (const row of rows) {
    let [vendor] = await db
      .select()
      .from(vendorsTable)
      .where(eq(vendorsTable.gstin, row.vendorGstin));

    if (!vendor) {
      [vendor] = await db
        .insert(vendorsTable)
        .values({
          name: row.vendorName,
          gstin: row.vendorGstin,
          riskScore: 50,
          complianceScore: 50,
          historicalBehavior: "New vendor ingested from upload — no prior history on file.",
          recoveryProbability: 60,
          avgResponseTimeDays: 5,
          status: "at_risk",
        })
        .returning();
    }

    const counterpart = await db
      .select()
      .from(invoicesTable)
      .where(
        and(
          eq(invoicesTable.invoiceNumber, row.invoiceNumber),
          eq(invoicesTable.vendorId, vendor.id),
          ne(invoicesTable.source, source),
        ),
      );

    const itcAmount = Math.round(row.gstAmount * 100) / 100;

    if (counterpart.length > 0) {
      await db
        .update(invoicesTable)
        .set({ matched: true, mismatchReason: null })
        .where(
          and(
            eq(invoicesTable.invoiceNumber, row.invoiceNumber),
            eq(invoicesTable.vendorId, vendor.id),
          ),
        );
      await db.insert(invoicesTable).values({
        invoiceNumber: row.invoiceNumber,
        vendorId: vendor.id,
        source,
        invoiceDate: row.invoiceDate,
        taxableValue: row.taxableValue,
        gstAmount: row.gstAmount,
        itcAmount,
        matched: true,
        mismatchReason: null,
      });
    } else {
      const existingSame = await db
        .select()
        .from(invoicesTable)
        .where(
          and(
            eq(invoicesTable.invoiceNumber, row.invoiceNumber),
            eq(invoicesTable.vendorId, vendor.id),
            eq(invoicesTable.source, source),
          ),
        );
      if (existingSame.length === 0) {
        await db.insert(invoicesTable).values({
          invoiceNumber: row.invoiceNumber,
          vendorId: vendor.id,
          source,
          invoiceDate: row.invoiceDate,
          taxableValue: row.taxableValue,
          gstAmount: row.gstAmount,
          itcAmount,
          matched: false,
          mismatchReason: `No corresponding entry found yet in other GST returns for invoice ${row.invoiceNumber}.`,
        });
      }
    }
    processed += 1;
  }
  return processed;
}

export async function runReconciliationPass() {
  const unresolvedMismatches = await db
    .select()
    .from(invoicesTable)
    .where(eq(invoicesTable.matched, false));

  const existingCaseInvoiceIds = new Set(
    (await db.select({ invoiceId: complianceCasesTable.invoiceId }).from(complianceCasesTable))
      .map((c) => c.invoiceId)
      .filter((id): id is number => id !== null),
  );

  const toCase = unresolvedMismatches.filter((inv) => !existingCaseInvoiceIds.has(inv.id));

  let casesCreated = 0;
  let itcAtRisk = 0;

  for (const inv of toCase) {
    const [vendor] = await db.select().from(vendorsTable).where(eq(vendorsTable.id, inv.vendorId));
    if (!vendor) continue;
    const priority: "low" | "medium" | "high" | "critical" =
      vendor.riskScore > 75 ? "critical" : vendor.riskScore > 55 ? "high" : vendor.riskScore > 35 ? "medium" : "low";
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);
    const [newCase] = await db
      .insert(complianceCasesTable)
      .values({
        caseNumber: `CASE-${1000 + Math.floor(Math.random() * 8999)}-${inv.id}`,
        vendorId: vendor.id,
        invoiceId: inv.id,
        itcAmount: inv.itcAmount,
        priority,
        status: "queued",
        recoveryPlan: `Send a reconciliation notice to ${vendor.name} referencing invoice ${inv.invoiceNumber} and request amendment or confirmation within 7 days.`,
        dueDate: dueDate.toISOString().slice(0, 10),
        owner: "AI Agent",
        confidenceScore: Math.max(35, 95 - vendor.riskScore),
        businessImpact: `Blocks ${inr(inv.itcAmount)} in ITC from being claimed this filing cycle.`,
      })
      .returning();

    await db.insert(caseActionsTable).values({
      caseId: newCase.id,
      type: "draft_email",
      status: "pending",
      title: `Draft reconciliation email to ${vendor.name}`,
      content: `Subject: ITC Reconciliation Required - ${newCase.caseNumber}\n\nDear ${vendor.name} team,\n\nOur reconciliation engine flagged invoice ${inv.invoiceNumber} as unmatched. This is blocking ${inr(inv.itcAmount)} in Input Tax Credit. Please amend or confirm within 7 days.\n\nRegards,\nGraphGST AI Compliance Desk`,
    });

    casesCreated += 1;
    itcAtRisk += inv.itcAmount;
  }

  return {
    casesCreated,
    mismatchesFound: unresolvedMismatches.length,
    invoicesProcessed: toCase.length,
    itcAtRisk: Math.round(itcAtRisk * 100) / 100,
    ranAt: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// Copilot
// ---------------------------------------------------------------------------

export async function answerCopilotQuery(question: string): Promise<string> {
  const q = question.toLowerCase();
  const [vendors, cases, approvals] = await Promise.all([
    db.select().from(vendorsTable),
    db.select().from(complianceCasesTable),
    db.select().from(approvalsTable),
  ]);
  const summary = await computeMissionSummary();

  const mentionedVendor = vendors.find((v) => q.includes(v.name.toLowerCase().split(" ")[0].toLowerCase()));

  if (mentionedVendor) {
    const vendorCases = cases.filter((c) => c.vendorId === mentionedVendor.id);
    return `${mentionedVendor.name} (GSTIN ${mentionedVendor.gstin}) has a risk score of ${mentionedVendor.riskScore}/100 and a compliance score of ${mentionedVendor.complianceScore}/100. ${mentionedVendor.historicalBehavior} There are currently ${vendorCases.length} case(s) associated with this vendor, with a recovery probability of ${mentionedVendor.recoveryProbability}%.`;
  }

  if (q.includes("highest risk") || q.includes("riskiest") || q.includes("most risky")) {
    const top = [...vendors].sort((a, b) => b.riskScore - a.riskScore)[0];
    if (!top) return "There are no vendors on file yet.";
    return `${top.name} currently carries the highest risk score in your portfolio at ${top.riskScore}/100, with a recovery probability of only ${top.recoveryProbability}%. ${top.historicalBehavior}`;
  }

  if (q.includes("recoverable")) {
    return `Based on historical vendor resolution behavior, an estimated ${inr(summary.recoverableItc)} of the ${inr(summary.itcAtRisk)} currently at risk is recoverable across ${summary.activeCases} active cases.`;
  }

  if (q.includes("at risk") || (q.includes("itc") && q.includes("how much"))) {
    return `${inr(summary.itcAtRisk)} in Input Tax Credit is currently at risk across ${summary.activeCases} active compliance cases.`;
  }

  if (q.includes("pending approval") || q.includes("awaiting approval") || q.includes("need my approval")) {
    const pending = approvals.filter((a) => a.status === "pending");
    if (pending.length === 0) return "There are no approvals awaiting your decision right now.";
    return `You have ${pending.length} approval(s) pending: ${pending.slice(0, 5).map((a) => a.title).join("; ")}.`;
  }

  if (q.includes("executive summary") || (q.includes("summary") && q.includes("generate"))) {
    const report = await generateReportContent("executive_summary");
    return report.content;
  }

  if (q.includes("escalat")) {
    const escalated = cases.filter((c) => c.status === "escalated");
    if (escalated.length === 0) return "No cases are currently escalated.";
    return `${escalated.length} case(s) are escalated: ${escalated.map((c) => c.caseNumber).join(", ")}.`;
  }

  if (q.includes("resolved") || q.includes("closed")) {
    return `${summary.casesResolved} case(s) have been resolved to date, out of ${cases.length} total cases opened.`;
  }

  if (q.includes("vendor") && (q.includes("how many") || q.includes("count"))) {
    return `You currently have ${summary.totalVendors} vendors on file, ${summary.highRiskVendors} of which are classified as high risk.`;
  }

  return `Here is where things stand: ${inr(summary.itcAtRisk)} in ITC is at risk across ${summary.activeCases} active cases, with ${inr(summary.recoverableItc)} estimated recoverable. ${summary.pendingApprovals} action(s) are awaiting your approval and ${summary.casesResolved} cases have been resolved. Try asking about a specific vendor, "which vendor is highest risk", "how much ITC is recoverable", or "generate an executive summary".`;
}
