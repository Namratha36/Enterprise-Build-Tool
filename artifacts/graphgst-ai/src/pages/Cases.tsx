import { useState } from "react";
import { useListCases, useGetCase } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, BoxSelect, Calendar, AlertTriangle, User, BrainCircuit, Activity } from "lucide-react";
import { format } from "date-fns";

export default function Cases() {
  const { data: cases, isLoading } = useListCases();
  const [selectedCaseId, setSelectedId] = useState<number | null>(null);

  const { data: caseDetail, isLoading: isDetailLoading } = useGetCase(selectedCaseId as number, {
    query: { enabled: !!selectedCaseId }
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'default';
      case 'medium': return 'secondary';
      default: return 'outline';
    }
  };

  if (selectedCaseId) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto">
        <Button variant="ghost" onClick={() => setSelectedId(null)} className="mb-2 -ml-4 text-muted-foreground">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Cases
        </Button>
        
        {isDetailLoading || !caseDetail ? (
          <div className="space-y-6">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : (
          <>
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <Badge variant={getPriorityColor(caseDetail.priority) as any} className="uppercase text-[10px]">
                    {caseDetail.priority} PRIORITY
                  </Badge>
                  <Badge variant="outline" className="uppercase text-[10px] font-mono border-primary text-primary">
                    {caseDetail.status.replace('_', ' ')}
                  </Badge>
                </div>
                <h1 className="text-3xl font-bold tracking-tight">Case {caseDetail.caseNumber}</h1>
                <p className="text-muted-foreground mt-1">Vendor: <span className="font-medium text-foreground">{caseDetail.vendorName}</span></p>
              </div>
              <div className="text-right">
                <p className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-1">ITC At Stake</p>
                <p className="text-2xl font-bold text-primary">₹{caseDetail.itcAmount.toLocaleString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <BrainCircuit className="h-5 w-5 mr-2 text-primary" />
                    AI Analysis & Recovery Plan
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">Business Impact</h4>
                    <p className="text-sm leading-relaxed">{caseDetail.businessImpact}</p>
                  </div>
                  <div className="bg-primary/5 border border-primary/20 p-4 rounded-lg">
                    <h4 className="text-sm font-mono text-primary uppercase tracking-widest mb-2 flex items-center">
                      <Activity className="h-4 w-4 mr-2" />
                      Execution Strategy
                    </h4>
                    <p className="text-sm font-mono leading-relaxed">{caseDetail.recoveryPlan}</p>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-6">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-mono text-muted-foreground uppercase tracking-widest">Metadata</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 text-sm">
                    <div className="flex justify-between items-center py-2 border-b border-border/50">
                      <span className="text-muted-foreground flex items-center"><Calendar className="h-4 w-4 mr-2" /> Due Date</span>
                      <span className="font-mono">{format(new Date(caseDetail.dueDate), 'MMM dd, yyyy')}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-border/50">
                      <span className="text-muted-foreground flex items-center"><User className="h-4 w-4 mr-2" /> Owner</span>
                      <span>{caseDetail.owner}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-border/50">
                      <span className="text-muted-foreground flex items-center"><AlertTriangle className="h-4 w-4 mr-2" /> Confidence</span>
                      <span className="font-mono">{caseDetail.confidenceScore}%</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Compliance Cases</h1>
        <p className="text-muted-foreground font-mono mt-1">AUTO-GENERATED FROM MISMATCHES</p>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 space-y-4">
              {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-[120px]">Case #</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>ITC Amount</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cases?.map((c) => (
                  <TableRow key={c.id} className="cursor-pointer group" onClick={() => setSelectedId(c.id)}>
                    <TableCell className="font-mono text-muted-foreground group-hover:text-foreground transition-colors">{c.caseNumber}</TableCell>
                    <TableCell className="font-medium">{c.vendorName}</TableCell>
                    <TableCell className="font-mono">₹{c.itcAmount.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={getPriorityColor(c.priority) as any} className="text-[10px] uppercase">
                        {c.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] uppercase border-border">
                        {c.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {format(new Date(c.dueDate), 'MMM dd')}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {cases?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                      <BoxSelect className="h-8 w-8 mx-auto mb-2 opacity-20" />
                      No active compliance cases.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}