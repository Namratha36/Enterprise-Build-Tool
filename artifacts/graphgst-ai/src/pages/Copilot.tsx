import { useState } from "react";
import { useQueryCopilot } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Send, Cpu, User } from "lucide-react";
import { format } from "date-fns";

type Message = {
  id: string;
  role: "user" | "ai";
  content: string;
  timestamp: Date;
};

export default function Copilot() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "ai",
      content: "I am GraphGST AI. I have full context on your vendors, invoices, active cases, and ITC at risk. What would you like to know?",
      timestamp: new Date()
    }
  ]);
  
  const copilotMutation = useQueryCopilot();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: query,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setQuery("");

    copilotMutation.mutate({ data: { question: userMsg.content } }, {
      onSuccess: (res) => {
        setMessages(prev => [...prev, {
          id: Date.now().toString() + "_ai",
          role: "ai",
          content: res.answer,
          timestamp: new Date(res.generatedAt || new Date())
        }]);
      }
    });
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">AI Copilot</h1>
        <p className="text-muted-foreground font-mono mt-1">NATURAL LANGUAGE SYSTEM INTERFACE</p>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden border-primary/20 shadow-[0_0_20px_rgba(var(--primary),0.05)] bg-background">
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`shrink-0 h-10 w-10 rounded-lg flex items-center justify-center ${msg.role === 'ai' ? 'bg-primary/20 border border-primary/30 text-primary shadow-[0_0_10px_rgba(var(--primary),0.2)]' : 'bg-secondary text-foreground'}`}>
                {msg.role === 'ai' ? <Cpu className="h-5 w-5" /> : <User className="h-5 w-5" />}
              </div>
              <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} max-w-[80%]`}>
                <div className={`px-5 py-3 rounded-2xl text-sm ${msg.role === 'ai' ? 'bg-card border border-border text-foreground' : 'bg-primary text-primary-foreground'}`}>
                  {msg.content}
                </div>
                <span className="text-[10px] font-mono text-muted-foreground mt-1.5 px-1">
                  {format(msg.timestamp, 'HH:mm:ss')}
                </span>
              </div>
            </div>
          ))}
          {copilotMutation.isPending && (
            <div className="flex gap-4">
              <div className="shrink-0 h-10 w-10 rounded-lg bg-primary/20 border border-primary/30 text-primary flex items-center justify-center animate-pulse">
                <Cpu className="h-5 w-5" />
              </div>
              <div className="px-5 py-4 rounded-2xl bg-card border border-border flex items-center gap-2">
                <span className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
        </div>
        
        <div className="p-4 bg-card border-t border-border">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <Input 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask about high-risk vendors, ITC exposure, or request a summary..."
              className="pr-12 py-6 bg-background border-border text-base focus-visible:ring-primary/50"
              disabled={copilotMutation.isPending}
            />
            <Button 
              type="submit" 
              size="icon" 
              className="absolute right-2 h-8 w-8 bg-primary/20 text-primary hover:bg-primary/30"
              disabled={!query.trim() || copilotMutation.isPending}
            >
              {copilotMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </form>
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1 no-scrollbar">
            {["Which vendors have the lowest compliance score?", "Summarize critical cases.", "Calculate total ITC at risk."].map((suggestion, i) => (
              <button 
                key={i}
                type="button"
                onClick={() => setQuery(suggestion)}
                className="whitespace-nowrap px-3 py-1.5 bg-secondary text-xs rounded-full text-muted-foreground hover:text-foreground transition-colors border border-border"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}