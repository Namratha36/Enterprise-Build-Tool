import { useState } from "react";
import { useListCases, useUpdateCaseStatus } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { getListCasesQueryKey } from "@workspace/api-client-react";
import { AlertCircle, Clock, CheckCircle2, PlayCircle, Loader2, Activity } from "lucide-react";
import { CaseStatus } from "@workspace/api-client-react";

const COLUMNS = [
  { id: "queued", title: "Queued", icon: Clock, color: "text-muted-foreground", bg: "bg-secondary" },
  { id: "planning", title: "Planning", icon: AlertCircle, color: "text-blue-500", bg: "bg-blue-500/10" },
  { id: "executing", title: "Executing", icon: PlayCircle, color: "text-primary", bg: "bg-primary/10" },
  { id: "waiting", title: "Waiting", icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10" },
  { id: "escalated", title: "Escalated", icon: AlertCircle, color: "text-destructive", bg: "bg-destructive/10" },
  { id: "resolved", title: "Resolved", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500/10" },
];

export default function Operations() {
  const { data: cases, isLoading } = useListCases();
  const updateMutation = useUpdateCaseStatus();
  const queryClient = useQueryClient();

  const [draggedId, setDraggedId] = useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent, id: number) => {
    setDraggedId(id);
    e.dataTransfer.setData("text/plain", id.toString());
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, status: string) => {
    e.preventDefault();
    const id = Number(e.dataTransfer.getData("text/plain"));
    if (!id || !status) return;

    // Only update if status actually changed
    const item = cases?.find(c => c.id === id);
    if (item && item.status !== status) {
      updateMutation.mutate(
        { id, data: { status: status as CaseStatus } },
        {
          onSuccess: () => {
            queryClient.setQueryData(getListCasesQueryKey(), (old: any) => {
              if (!old) return old;
              return old.map((c: any) => c.id === id ? { ...c, status } : c);
            });
          }
        }
      );
    }
    setDraggedId(null);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-destructive text-destructive-foreground';
      case 'high': return 'bg-primary text-primary-foreground';
      case 'medium': return 'bg-secondary text-secondary-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="space-y-6 max-w-[1800px] mx-auto h-[calc(100vh-8rem)] flex flex-col">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Operations Board</h1>
        <p className="text-muted-foreground font-mono mt-1">REAL-TIME EXECUTION STATE</p>
      </div>

      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex gap-4 h-full min-w-max">
          {COLUMNS.map((col) => {
            const columnCases = cases?.filter(c => c.status === col.id) || [];
            
            return (
              <div 
                key={col.id}
                className="w-[320px] flex flex-col bg-card/50 border border-border rounded-xl overflow-hidden shrink-0"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, col.id)}
              >
                <div className={`p-4 border-b border-border ${col.bg} flex justify-between items-center`}>
                  <div className="flex items-center gap-2">
                    <col.icon className={`h-4 w-4 ${col.color}`} />
                    <h3 className="font-bold text-sm tracking-widest uppercase">{col.title}</h3>
                  </div>
                  <Badge variant="outline" className="font-mono text-xs bg-background/50 backdrop-blur-sm">
                    {columnCases.length}
                  </Badge>
                </div>
                
                <div className="flex-1 p-3 overflow-y-auto space-y-3">
                  {isLoading ? (
                    <>
                      <Skeleton className="h-32 w-full rounded-lg" />
                      <Skeleton className="h-32 w-full rounded-lg" />
                    </>
                  ) : columnCases.map(c => (
                    <Card 
                      key={c.id} 
                      draggable
                      onDragStart={(e) => handleDragStart(e, c.id)}
                      onDragEnd={() => setDraggedId(null)}
                      className={`cursor-grab active:cursor-grabbing border-l-4 shadow-sm transition-all hover:shadow-md ${draggedId === c.id ? 'opacity-50 scale-95' : 'opacity-100'} ${c.priority === 'critical' ? 'border-l-destructive' : c.priority === 'high' ? 'border-l-primary' : 'border-l-secondary'}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <Badge variant="outline" className="text-[10px] font-mono border-border bg-background">
                            {c.caseNumber}
                          </Badge>
                          <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-sm ${getPriorityColor(c.priority)}`}>
                            {c.priority}
                          </span>
                        </div>
                        <h4 className="font-medium text-sm mb-1">{c.vendorName}</h4>
                        <p className="text-primary font-mono text-xs font-bold mb-3">₹{c.itcAmount.toLocaleString()}</p>
                        
                        {col.id === 'planning' && (
                          <div className="mt-3 pt-3 border-t border-border flex items-center text-[10px] font-mono text-muted-foreground">
                            <Loader2 className="h-3 w-3 mr-1 animate-spin" /> GENERATING PLAN...
                          </div>
                        )}
                        {col.id === 'executing' && (
                          <div className="mt-3 pt-3 border-t border-border flex items-center text-[10px] font-mono text-primary">
                            <Activity className="h-3 w-3 mr-1" /> RUNNING ACTIONS
                          </div>
                        )}
                        {col.id === 'waiting' && (
                          <div className="mt-3 pt-3 border-t border-border flex items-center text-[10px] font-mono text-amber-500">
                            <Clock className="h-3 w-3 mr-1" /> PENDING VENDOR
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                  
                  {!isLoading && columnCases.length === 0 && (
                    <div className="h-24 flex items-center justify-center text-xs font-mono text-muted-foreground/50 border-2 border-dashed border-border/50 rounded-lg">
                      Drop Here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}