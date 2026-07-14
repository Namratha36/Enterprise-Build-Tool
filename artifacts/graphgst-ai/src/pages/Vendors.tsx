import { useListVendors, useGetVendor } from "@workspace/api-client-react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Briefcase, Activity, AlertTriangle, CheckCircle2, Clock } from "lucide-react";

export default function Vendors() {
  const { data: vendors, isLoading } = useListVendors();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const { data: vendorDetail, isLoading: isDetailLoading } = useGetVendor(selectedId as number, {
    query: { enabled: !!selectedId }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'emerald-500';
      case 'at_risk': return 'amber-500';
      case 'high_risk': return 'destructive';
      default: return 'muted-foreground';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-500';
    if (score >= 50) return 'text-amber-500';
    return 'text-destructive';
  };

  if (selectedId) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto">
        <Button variant="ghost" onClick={() => setSelectedId(null)} className="mb-2 -ml-4 text-muted-foreground">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Intelligence
        </Button>

        {isDetailLoading || !vendorDetail ? (
          <div className="space-y-6">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : (
          <>
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <Badge className={`uppercase text-[10px] bg-${getStatusColor(vendorDetail.status)}/20 text-${getStatusColor(vendorDetail.status)} border-none`}>
                    {vendorDetail.status.replace('_', ' ')}
                  </Badge>
                  <span className="text-xs text-muted-foreground font-mono">GSTIN: {vendorDetail.gstin}</span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight">{vendorDetail.name}</h1>
              </div>
              <div className="text-right flex gap-6">
                <div>
                  <p className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-1">Risk Score</p>
                  <p className={`text-2xl font-bold ${vendorDetail.riskScore > 70 ? 'text-destructive' : 'text-primary'}`}>
                    {vendorDetail.riskScore}/100
                  </p>
                </div>
                <div>
                  <p className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-1">Compliance</p>
                  <p className={`text-2xl font-bold ${getScoreColor(vendorDetail.complianceScore)}`}>
                    {vendorDetail.complianceScore}%
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <Activity className="h-5 w-5 mr-2 text-primary" />
                    Behavioral Profile
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">Historical Assessment</h4>
                    <p className="text-sm leading-relaxed">{vendorDetail.historicalBehavior}</p>
                  </div>
                  
                  <div className="space-y-4 pt-4 border-t border-border">
                    <h4 className="text-sm font-mono text-primary uppercase tracking-widest flex items-center mb-4">
                      Recovery Metrics
                    </h4>
                    <div className="grid grid-cols-2 gap-8">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-muted-foreground">Recovery Probability</span>
                          <span className="font-mono">{vendorDetail.recoveryProbability}%</span>
                        </div>
                        <Progress value={vendorDetail.recoveryProbability} className="h-2" />
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center shrink-0">
                          <Clock className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="text-2xl font-mono leading-none">{vendorDetail.avgResponseTimeDays}</p>
                          <p className="text-xs text-muted-foreground">Avg Response (Days)</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-6">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-mono text-muted-foreground uppercase tracking-widest">Active Engagement</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col items-center justify-center py-6 text-center">
                    <div className="h-16 w-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
                      <span className="text-2xl font-bold text-primary">{vendorDetail.pendingCases}</span>
                    </div>
                    <p className="font-medium text-foreground">Pending Cases</p>
                    <p className="text-sm text-muted-foreground mt-1">Currently managed by AI</p>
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
        <h1 className="text-3xl font-bold tracking-tight">Vendor Intelligence</h1>
        <p className="text-muted-foreground font-mono mt-1">PROFILING AND RISK ASSESSMENT</p>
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
                  <TableHead className="w-[200px]">Vendor</TableHead>
                  <TableHead>GSTIN</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Compliance</TableHead>
                  <TableHead className="text-center">Risk Score</TableHead>
                  <TableHead className="text-center">Active Cases</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vendors?.map((v) => (
                  <TableRow key={v.id} className="cursor-pointer group" onClick={() => setSelectedId(v.id)}>
                    <TableCell className="font-medium">{v.name}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{v.gstin}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`uppercase text-[10px] text-${getStatusColor(v.status)} border-${getStatusColor(v.status)}/50 bg-${getStatusColor(v.status)}/10`}>
                        {v.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className={`font-mono ${getScoreColor(v.complianceScore)}`}>{v.complianceScore}%</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="font-mono">{v.riskScore}</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="bg-secondary text-foreground px-2 py-1 rounded-full text-xs font-mono">
                        {v.pendingCases}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                        Profile
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {vendors?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                      <Briefcase className="h-8 w-8 mx-auto mb-2 opacity-20" />
                      No vendor data available.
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