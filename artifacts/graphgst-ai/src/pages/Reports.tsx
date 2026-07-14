import { useState } from "react";
import { useGenerateReport, useExportCasesCsv } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download, Loader2, ArrowRight, Table as TableIcon } from "lucide-react";
import { jsPDF } from "jspdf";
import { useToast } from "@/hooks/use-toast";

export default function Reports() {
  const generateMutation = useGenerateReport();
  const exportCsvQuery = useExportCasesCsv({ query: { enabled: false } });
  const { toast } = useToast();
  const [report, setReport] = useState<any>(null);
  
  const reportTypes = [
    { id: "executive_summary", title: "Executive Summary", desc: "High-level overview of ITC risk and recovery." },
    { id: "risk_report", title: "Risk Report", desc: "Detailed breakdown of at-risk vendors and exposure." },
    { id: "compliance_report", title: "Compliance Report", desc: "Audit-ready log of all actions taken by the AI." }
  ] as const;

  const handleGenerate = (type: "executive_summary" | "risk_report" | "compliance_report") => {
    generateMutation.mutate({ data: { type } }, {
      onSuccess: (data) => setReport(data)
    });
  };

  const handleDownloadPdf = () => {
    if (!report) return;
    const doc = new jsPDF();
    
    // Simple rendering for the PDF
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text(report.title, 20, 20);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Generated at: ${new Date(report.generatedAt).toLocaleString()}`, 20, 30);
    
    let y = 50;
    report.sections.forEach((sec: any) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text(sec.heading, 20, y);
      y += 10;
      
      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");
      const lines = doc.splitTextToSize(sec.body, 170);
      doc.text(lines, 20, y);
      y += (lines.length * 7) + 10;
    });
    
    doc.save(`${report.title.toLowerCase().replace(/\s+/g, '_')}.pdf`);
  };

  const handleExportCsv = async () => {
    try {
      const result = await exportCsvQuery.refetch();
      if (result.data) {
        const blob = new Blob([result.data.csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = result.data.fileName;
        a.click();
        URL.revokeObjectURL(url);
        toast({ title: "CSV Exported successfully" });
      }
    } catch (e) {
      toast({ title: "Failed to export CSV", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Intelligence Reports</h1>
          <p className="text-muted-foreground font-mono mt-1">GENERATED ON-DEMAND BY AI</p>
        </div>
        <Button onClick={handleExportCsv} variant="outline" className="border-primary/50 text-primary hover:bg-primary/10">
          <TableIcon className="h-4 w-4 mr-2" />
          Export All Cases (CSV)
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {reportTypes.map((rt) => (
          <Card key={rt.id} className="hover:border-primary/50 transition-colors cursor-pointer" onClick={() => handleGenerate(rt.id)}>
            <CardContent className="p-6">
              <FileText className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-bold mb-1">{rt.title}</h3>
              <p className="text-sm text-muted-foreground mb-6">{rt.desc}</p>
              <div className="text-xs font-mono text-primary flex items-center group">
                GENERATE <ArrowRight className="h-3 w-3 ml-1 group-hover:translate-x-1 transition-transform" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {generateMutation.isPending && (
        <Card className="border-dashed border-2 animate-pulse bg-secondary/20">
          <CardContent className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="h-10 w-10 animate-spin mb-4 text-primary" />
            <p className="font-mono text-sm tracking-widest uppercase">Synthesizing Data...</p>
          </CardContent>
        </Card>
      )}

      {report && !generateMutation.isPending && (
        <Card className="border-primary/20 shadow-[0_0_20px_rgba(var(--primary),0.05)]">
          <CardHeader className="flex flex-row items-start justify-between border-b border-border bg-card">
            <div>
              <CardTitle className="text-2xl">{report.title}</CardTitle>
              <p className="text-xs text-muted-foreground font-mono mt-2">
                GENERATED: {new Date(report.generatedAt).toLocaleString()}
              </p>
            </div>
            <Button onClick={handleDownloadPdf} className="shrink-0 bg-primary/20 text-primary hover:bg-primary/30">
              <Download className="h-4 w-4 mr-2" /> Download PDF
            </Button>
          </CardHeader>
          <CardContent className="p-8 space-y-8 bg-background">
            <div className="prose prose-sm dark:prose-invert max-w-none font-mono">
              <p className="text-lg leading-relaxed">{report.content}</p>
              <hr className="border-border my-8" />
              {report.sections.map((sec: any, i: number) => (
                <div key={i} className="mb-8">
                  <h3 className="text-primary uppercase tracking-widest text-sm mb-4">{sec.heading}</h3>
                  <div className="bg-card p-6 rounded-lg border border-border whitespace-pre-wrap text-sm leading-relaxed">
                    {sec.body}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}