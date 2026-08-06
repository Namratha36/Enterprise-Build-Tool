import { Link, useLocation } from "wouter";
import { useEffect } from "react";
import { 
  Activity, 
  AlertCircle, 
  BoxSelect, 
  Briefcase, 
  CheckSquare, 
  Cpu, 
  FileText, 
  KanbanSquare, 
  Network, 
  UploadCloud,
  ChevronRight,
  ShieldCheck,
  TerminalSquare,
  LogOut
} from "lucide-react";
import { useListAlerts } from "@workspace/api-client-react";

export function Shell({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { data: alerts } = useListAlerts();
  
  const unreadAlerts = alerts?.filter(a => !a.read).length || 0;

  useEffect(() => {
    // Route Protection
    if (!localStorage.getItem("graphgst_auth")) {
      setLocation("/login");
    }
  }, [location, setLocation]);

  const handleSignOut = () => {
    localStorage.removeItem("graphgst_auth");
    setLocation("/");
  };

  const navItems = [
    { href: "/dashboard", icon: TerminalSquare, label: "Mission Control" },
    { href: "/operations", icon: KanbanSquare, label: "Operations" },
    { href: "/cases", icon: BoxSelect, label: "Cases" },
    { href: "/actions", icon: Activity, label: "Action Center" },
    { href: "/approvals", icon: CheckSquare, label: "Approvals", badge: unreadAlerts > 0 ? "!" : null },
    { href: "/vendors", icon: Briefcase, label: "Vendors" },
    { href: "/knowledge-graph", icon: Network, label: "Graph" },
    { href: "/reports", icon: FileText, label: "Reports" },
    { href: "/uploads", icon: UploadCloud, label: "Uploads" },
    { href: "/alerts", icon: AlertCircle, label: "Alerts", badge: unreadAlerts > 0 ? unreadAlerts : null },
    { href: "/copilot", icon: Cpu, label: "AI Copilot" },
  ];

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden text-foreground selection:bg-primary selection:text-primary-foreground">
      {/* Sidebar */}
      <div className="w-64 border-r border-border bg-card flex flex-col justify-between hidden md:flex shrink-0">
        <div>
          <div className="h-16 flex items-center px-6 border-b border-border">
            <ShieldCheck className="h-6 w-6 text-primary mr-3" />
            <span className="font-bold text-lg tracking-tight">GraphGST <span className="text-primary opacity-90">AI</span></span>
          </div>
          <nav className="p-4 space-y-1">
            <div className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-4 px-2">Core System</div>
            {navItems.map((item) => {
              const active = location === item.href;
              return (
                <Link key={item.href} href={item.href} className={`flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${active ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'}`}>
                  <div className="flex items-center">
                    <item.icon className={`h-4 w-4 mr-3 ${active ? 'text-primary' : 'opacity-70'}`} />
                    {item.label}
                  </div>
                  {item.badge && (
                    <span className="bg-primary text-primary-foreground text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-sm">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="p-4 border-t border-border space-y-4">
          <div className="flex items-center px-3 py-2 rounded-md bg-secondary/30">
            <div className="h-2 w-2 rounded-full bg-primary animate-pulse mr-3" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-mono font-medium text-foreground truncate">System Online</p>
              <p className="text-[10px] font-mono text-muted-foreground truncate">Auto-reconciliation active</p>
            </div>
          </div>
          <button onClick={handleSignOut} className="w-full flex items-center justify-center gap-2 py-2 text-xs font-mono text-muted-foreground hover:text-destructive transition-colors">
            <LogOut className="h-4 w-4" />
            SIGN OUT
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-16 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex items-center px-6 z-10 justify-between">
          <div className="flex items-center text-sm font-mono text-muted-foreground">
            <span>GraphGST</span>
            <ChevronRight className="h-3 w-3 mx-1 opacity-50" />
            <span className="text-foreground">{navItems.find(i => i.href === location)?.label || "Page"}</span>
          </div>
          <button onClick={handleSignOut} className="md:hidden p-2 text-muted-foreground hover:text-destructive">
             <LogOut className="h-5 w-5" />
          </button>
        </header>
        <main className="flex-1 overflow-auto bg-background p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
