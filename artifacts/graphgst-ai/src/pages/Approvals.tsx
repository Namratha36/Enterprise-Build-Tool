import { useState } from "react";
import { useListApprovals, useDecideApproval } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, X, AlertCircle, BrainCircuit, MessageSquare, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListApprovalsQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export default function Approvals() {
  const { data: approvals, isLoading } = useListApprovals();
  const decideMutation = useDecideApproval();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const pendingApprovals = approvals?.filter(a => a.status === 'pending') || [];
  const pastApprovals = approvals?.filter(a => a.status !== 'pending') || [];

  const handleDecision = (id: number, decision: "approve" | "reject" | "modify") => {
    setSelectedId(id);
    decideMutation.mutate(
      { id, data: { decision, notes: decision === "modify" ? "User requested modifications." : undefined } },
      {
        onSuccess: (updated) => {
          toast({ title: `Action ${decision}d` });
          queryClient.setQueryData(getListApprovalsQueryKey(), (old: any) => {
            if (!old) return old;
            return old.map((a: any) => a.id === id ? updated : a);
          });
          setSelectedId(null);
        },
        onError: () => setSelectedId(null)
      }
    );
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Human-in-the-Loop Approvals</h1>
        <p className="text-muted-foreground font-mono mt-1">JUDGMENT CALLS REQUIRED BY AI</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-4">Pending Review ({pendingApprovals.length})</h2>
        
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        ) : pendingApprovals.length === 0 ? (
          <div className="border border-dashed border-border rounded-xl p-12 text-center text-muted-foreground bg-card">
            <Check className="h-10 w-10 mx-auto mb-4 opacity-20" />
            <p className="font-medium text-foreground">All caught up.</p>
            <p className="text-sm">The AI is operating autonomously within bounds.</p>
          </div>
        ) : (
          pendingApprovals.map((approval) => (
            <Card key={approval.id} className="border-primary/30 shadow-[0_0_15px_rgba(var(--primary),0.05)] overflow-hidden">
              <div className="h-1 w-full bg-gradient-to-r from-primary/50 to-primary/10" />
              <CardHeader className="pb-3 border-b border-border bg-card">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="font-mono text-xs">{approval.caseNumber}</Badge>
                      <span className="text-xs text-muted-foreground font-mono">{new Date(approval.requestedAt).toLocaleString()}</span>
                    </div>
                    <CardTitle className="text-xl">{approval.title}</CardTitle>
                  </div>
                  <Badge className="bg-amber-500/20 text-amber-500 border-none animate-pulse">ACTION REQUIRED</Badge>
                </div>
              </CardHeader>
              <CardContent className="py-6 space-y-6">
                <div>
                  <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2 flex items-center">
                    <MessageSquare className="h-3 w-3 mr-1.5" /> Action Summary
                  </h4>
                  <p className="text-sm leading-relaxed">{approval.summary}</p>
                </div>
                
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                  <h4 className="text-xs font-mono text-primary uppercase tracking-wider mb-2 flex items-center">
                    <BrainCircuit className="h-3 w-3 mr-1.5" /> AI Reasoning
                  </h4>
                  <p className="text-sm font-mono leading-relaxed">{approval.aiReasoning}</p>
                </div>
              </CardContent>
              <CardFooter className="border-t border-border bg-card p-4 flex gap-3">
                <Button 
                  onClick={() => handleDecision(approval.id, "approve")}
                  disabled={decideMutation.isPending && selectedId === approval.id}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white"
                >
                  {decideMutation.isPending && selectedId === approval.id ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Check className="h-4 w-4 mr-2" />}
                  AUTHORIZE EXECUTION
                </Button>
                <Button 
                  onClick={() => handleDecision(approval.id, "modify")}
                  disabled={decideMutation.isPending && selectedId === approval.id}
                  variant="outline" 
                  className="flex-1"
                >
                  MODIFY PARAMETERS
                </Button>
                <Button 
                  onClick={() => handleDecision(approval.id, "reject")}
                  disabled={decideMutation.isPending && selectedId === approval.id}
                  variant="destructive" 
                  className="flex-1"
                >
                  {decideMutation.isPending && selectedId === approval.id ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <X className="h-4 w-4 mr-2" />}
                  ABORT
                </Button>
              </CardFooter>
            </Card>
          ))
        )}
      </div>

      {pastApprovals.length > 0 && (
        <div className="pt-8">
          <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-4">Past Decisions</h2>
          <div className="space-y-2">
            {pastApprovals.map(approval => (
              <div key={approval.id} className="flex items-center justify-between p-3 rounded-md bg-card border border-border text-sm">
                <div className="flex items-center gap-3">
                  {approval.status === 'approved' && <Check className="h-4 w-4 text-emerald-500" />}
                  {approval.status === 'rejected' && <X className="h-4 w-4 text-destructive" />}
                  {approval.status === 'modified' && <AlertCircle className="h-4 w-4 text-amber-500" />}
                  <span className="font-medium">{approval.title}</span>
                  <span className="text-xs text-muted-foreground font-mono">{approval.caseNumber}</span>
                </div>
                <Badge variant="outline" className="uppercase text-[10px]">{approval.status}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}