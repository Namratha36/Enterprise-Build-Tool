import { Link } from "wouter";
import { ShieldCheck, ArrowRight, Activity, BoxSelect, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground flex flex-col relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 blur-[100px] rounded-full pointer-events-none" />

      {/* Header */}
      <header className="h-20 border-b border-border/50 bg-background/50 backdrop-blur-md z-10 flex items-center justify-between px-8 max-w-7xl w-full mx-auto">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-primary/10 rounded-lg flex items-center justify-center border border-primary/20">
            <ShieldCheck className="h-6 w-6 text-primary" />
          </div>
          <span className="font-bold text-xl tracking-tight">
            GraphGST <span className="text-primary">AI</span>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="ghost" className="font-mono text-sm tracking-widest uppercase">
              Sign In
            </Button>
          </Link>
          <Link href="/login">
            <Button className="font-mono text-sm tracking-widest uppercase group">
              Access System
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center p-8 z-10 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-mono mb-8 animate-pulse">
          <span className="h-2 w-2 rounded-full bg-primary" />
          ENTERPRISE RECONCILIATION ENGINE v2.0
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight max-w-4xl mb-6">
          Autonomous GST <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">
            Reconciliation & Recovery
          </span>
        </h1>
        
        <p className="text-xl text-muted-foreground max-w-2xl mb-12 font-medium">
          Eliminate manual matching, predict vendor defaults, and automate ITC recovery workflows with deep-learning graph intelligence.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <Link href="/login">
            <Button size="lg" className="h-14 px-8 text-lg group bg-primary hover:bg-primary/90 text-primary-foreground">
              Initialize Mission Control
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="h-14 px-8 text-lg border-primary/50 text-primary hover:bg-primary/10">
              View Live Demo
            </Button>
          </Link>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24 max-w-5xl w-full text-left">
          <div className="p-6 rounded-2xl bg-card border border-border">
            <Activity className="h-8 w-8 text-primary mb-4" />
            <h3 className="text-lg font-bold mb-2">Real-Time Risk Scoring</h3>
            <p className="text-sm text-muted-foreground">Continuously evaluates vendor compliance health using historical filing data and graph network analysis.</p>
          </div>
          <div className="p-6 rounded-2xl bg-card border border-border">
            <BoxSelect className="h-8 w-8 text-blue-400 mb-4" />
            <h3 className="text-lg font-bold mb-2">Automated Enforcement</h3>
            <p className="text-sm text-muted-foreground">Triggers automated ERP payment blocks and dispatches AI-drafted legal notices to defaulting suppliers.</p>
          </div>
          <div className="p-6 rounded-2xl bg-card border border-border">
            <Briefcase className="h-8 w-8 text-emerald-400 mb-4" />
            <h3 className="text-lg font-bold mb-2">ITC Recovery Pipelines</h3>
            <p className="text-sm text-muted-foreground">Tracks 100% of at-risk Input Tax Credit through systematic workflows until successful recovery is achieved.</p>
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="py-6 border-t border-border/50 text-center z-10 text-muted-foreground font-mono text-xs">
        &copy; {new Date().getFullYear()} GraphGST AI Solutions. Built for enterprise scale.
      </footer>
    </div>
  );
}
