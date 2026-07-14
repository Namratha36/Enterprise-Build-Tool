import { useGetMissionControl } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Activity, AlertTriangle, BoxSelect, CheckCircle2, Clock, Cpu, ArrowUpRight, CheckSquare } from "lucide-react";
import { format } from "date-fns";

export default function MissionControl() {
  const { data, isLoading } = useGetMissionControl();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-[400px] lg:col-span-2" />
          <Skeleton className="h-[400px]" />
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Mission Control</h1>
        <p className="text-muted-foreground font-mono mt-1 flex items-center">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse mr-2" />
          SYSTEM OPERATIONAL • {format(new Date(), "HH:mm:ss 'UTC'X")}
        </p>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <p className="text-sm font-mono text-muted-foreground uppercase tracking-widest">ITC At Risk</p>
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <h2 className="text-3xl font-bold text-foreground">₹{data.itcAtRisk.toLocaleString()}</h2>
            <div className="mt-4 flex items-center text-xs text-muted-foreground">
              <span className="text-destructive font-medium flex items-center"><ArrowUpRight className="h-3 w-3 mr-0.5" /> 12%</span>
              <span className="ml-2">vs last cycle</span>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <p className="text-sm font-mono text-muted-foreground uppercase tracking-widest">Recoverable</p>
              <BoxSelect className="h-5 w-5 text-emerald-500" />
            </div>
            <h2 className="text-3xl font-bold text-emerald-500">₹{data.recoverableItc.toLocaleString()}</h2>
            <div className="mt-4 flex items-center text-xs text-muted-foreground">
              Across {data.activeCases} active cases
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <p className="text-sm font-mono text-muted-foreground uppercase tracking-widest">Resolved</p>
              <CheckCircle2 className="h-5 w-5 text-primary" />
            </div>
            <h2 className="text-3xl font-bold text-foreground">{data.casesResolved}</h2>
            <div className="mt-4 flex items-center text-xs text-muted-foreground">
              Cases successfully closed
            </div>
          </CardContent>
        </Card>

        <Card className={data.pendingApprovals > 0 ? "border-amber-500/30 bg-amber-500/5" : ""}>
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <p className="text-sm font-mono text-muted-foreground uppercase tracking-widest">Awaiting You</p>
              <CheckSquare className="h-5 w-5 text-amber-500" />
            </div>
            <h2 className="text-3xl font-bold text-foreground">{data.pendingApprovals}</h2>
            <div className="mt-4 flex items-center text-xs text-amber-500 font-medium">
              Approvals blocking AI execution
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main AI Activity Stream */}
        <Card className="lg:col-span-2 flex flex-col">
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="flex items-center text-lg">
              <Cpu className="h-5 w-5 mr-2 text-primary" />
              Autonomous Engine Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex-1 overflow-y-auto max-h-[500px]">
            <div className="relative border-l border-border/50 ml-6 my-6 space-y-8">
              {data.timeline.map((event, i) => (
                <div key={event.id} className="relative pl-6 pr-6">
                  <div className="absolute -left-1.5 top-1.5 h-3 w-3 rounded-full bg-primary ring-4 ring-background" />
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-muted-foreground">{format(new Date(event.timestamp), "HH:mm")}</span>
                      {i === 0 && <Badge variant="outline" className="text-[10px] h-5 bg-primary/10 text-primary border-primary/20">LATEST</Badge>}
                    </div>
                    <p className="text-sm font-medium text-foreground">{event.title}</p>
                    <p className="text-sm text-muted-foreground">{event.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {/* Current Tasks */}
          <Card>
            <CardHeader className="pb-3 border-b border-border">
              <CardTitle className="text-sm font-mono uppercase tracking-widest flex items-center">
                <Activity className="h-4 w-4 mr-2" />
                Active Threads
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-5">
              {data.currentTasks.map((task) => (
                <div key={task.id} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{task.title}</span>
                    <span className="text-muted-foreground font-mono">{task.progress}%</span>
                  </div>
                  <Progress value={task.progress} className="h-1.5" />
                  <div className="flex justify-between items-center mt-1">
                    <Badge variant="outline" className="text-[10px] uppercase">{task.status.replace('_', ' ')}</Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Vendors Overview */}
          <Card>
            <CardHeader className="pb-3 border-b border-border">
              <CardTitle className="text-sm font-mono uppercase tracking-widest flex items-center">
                <AlertTriangle className="h-4 w-4 mr-2 text-destructive" />
                Vendor Risk Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="flex items-end gap-3 mb-6">
                <span className="text-4xl font-bold text-destructive">{data.highRiskVendors}</span>
                <span className="text-sm text-muted-foreground mb-1">high risk vendors identified</span>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm items-center p-2 rounded bg-secondary/50">
                  <span>Total Monitored</span>
                  <span className="font-mono font-medium">{data.totalVendors}</span>
                </div>
                <div className="flex justify-between text-sm items-center p-2 rounded bg-destructive/10 text-destructive border border-destructive/20">
                  <span>Critical Action Required</span>
                  <span className="font-mono font-medium">{Math.floor(data.highRiskVendors * 0.4)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}