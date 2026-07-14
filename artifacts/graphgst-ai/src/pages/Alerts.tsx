import { useState } from "react";
import { useListAlerts, useMarkAlertRead } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, CheckCircle2, Clock, ShieldAlert, Zap, BoxSelect, Check } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListAlertsQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";

export default function Alerts() {
  const { data: alerts, isLoading } = useListAlerts();
  const markRead = useMarkAlertRead();
  const queryClient = useQueryClient();

  const handleMarkRead = (id: number) => {
    markRead.mutate({ id }, {
      onSuccess: () => {
        // Optimistic update
        queryClient.setQueryData(getListAlertsQueryKey(), (old: any) => {
          if (!old) return old;
          return old.map((a: any) => a.id === id ? { ...a, read: true } : a);
        });
      }
    });
  };

  const getAlertIcon = (type: string) => {
    switch(type) {
      case 'high_risk_vendor': return <ShieldAlert className="h-5 w-5 text-destructive" />;
      case 'approval_required': return <CheckCircle2 className="h-5 w-5 text-primary" />;
      case 'deadline_approaching': return <Clock className="h-5 w-5 text-amber-500" />;
      case 'vendor_responded': return <Zap className="h-5 w-5 text-blue-400" />;
      case 'case_resolved': return <CheckCircle2 className="h-5 w-5 text-emerald-500" />;
      case 'itc_recovered': return <BoxSelect className="h-5 w-5 text-emerald-500" />;
      default: return <AlertCircle className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch(severity) {
      case 'critical': return 'destructive';
      case 'warning': return 'default';
      default: return 'secondary';
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Alerts</h1>
          <p className="text-muted-foreground font-mono mt-1">REAL-TIME NOTIFICATIONS</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Activity Feed</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1,2,3,4].map(i => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : alerts?.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <AlertCircle className="h-12 w-12 mx-auto opacity-20 mb-4" />
              <p>No alerts in the system.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {alerts?.map((alert) => (
                <div 
                  key={alert.id} 
                  className={`flex items-start gap-4 p-4 rounded-lg border transition-colors ${alert.read ? 'bg-background/50 border-border/50 opacity-70' : 'bg-card border-border shadow-sm'}`}
                >
                  <div className="mt-0.5 shrink-0 bg-background rounded-full p-2 border border-border">
                    {getAlertIcon(alert.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={getSeverityColor(alert.severity) as any} className="uppercase text-[10px]">
                        {alert.severity}
                      </Badge>
                      <span className="text-xs text-muted-foreground font-mono">
                        {format(new Date(alert.createdAt), 'MMM d, HH:mm')}
                      </span>
                    </div>
                    <p className={`text-sm ${alert.read ? 'text-muted-foreground' : 'text-foreground font-medium'}`}>
                      {alert.message}
                    </p>
                  </div>
                  {!alert.read && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleMarkRead(alert.id)}
                      className="shrink-0 h-8"
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Mark Read
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}