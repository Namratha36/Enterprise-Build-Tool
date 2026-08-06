import { Link, useLocation } from "wouter";
import { useState } from "react";
import { ShieldCheck, ArrowRight, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");

  const handleLogin = (isGuest: boolean, e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!isGuest && !email) return;
    
    setLoading(true);
    // Simulate auth check or guest login
    setTimeout(() => {
      localStorage.setItem("graphgst_auth", isGuest ? "guest_token" : "admin_token");
      toast({
        title: "Authentication successful",
        description: isGuest ? "Welcome, Guest Operator." : "Welcome to GraphGST AI Mission Control.",
      });
      setLocation("/dashboard");
    }, 1200);
  };

  return (
    <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center p-4 selection:bg-primary selection:text-primary-foreground">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-4 border border-primary/20 shadow-[0_0_30px_rgba(var(--primary),0.15)]">
            <ShieldCheck className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">GraphGST <span className="text-primary">AI</span></h1>
          <p className="text-muted-foreground text-sm font-mono mt-2">AUTONOMOUS COMPLIANCE SYSTEM</p>
        </div>

        <div className="bg-card border border-border p-8 rounded-xl shadow-2xl relative overflow-hidden">
          {/* Decorative background glow */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 blur-[50px] rounded-full pointer-events-none" />
          
          <form onSubmit={(e) => handleLogin(false, e)} className="space-y-6 relative z-10">
            <div className="space-y-2">
              <label htmlFor="email" className="text-xs font-mono font-medium text-muted-foreground uppercase tracking-widest">Operator Identity</label>
              <input 
                id="email"
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="cfo@enterprise.com"
                className="w-full bg-background border border-border rounded-md px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all text-foreground placeholder:text-muted-foreground/50"
                required
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="pass" className="text-xs font-mono font-medium text-muted-foreground uppercase tracking-widest">Access Code</label>
              <input 
                id="pass"
                type="password" 
                placeholder="••••••••••••"
                className="w-full bg-background border border-border rounded-md px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all text-foreground placeholder:text-muted-foreground/50"
                required
              />
            </div>

            <div className="flex flex-col space-y-3">
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-primary text-primary-foreground font-medium py-3 px-4 rounded-md hover:bg-primary/90 transition-colors flex items-center justify-center group disabled:opacity-70"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    Initialize Session
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
              
              <button 
                type="button" 
                onClick={() => handleLogin(true)}
                disabled={loading}
                className="w-full bg-secondary/50 text-foreground font-medium py-3 px-4 rounded-md hover:bg-secondary/80 border border-border transition-colors flex items-center justify-center disabled:opacity-70"
              >
                Login as Guest (Demo)
              </button>
            </div>
          </form>
          
          <div className="mt-6 pt-6 border-t border-border flex items-center justify-center">
            <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Secure connection established
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
