import { useState, useRef } from "react";
import { useUploadGstFile, useGetUploadStatus, useRunReconciliation } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UploadCloud, File, PlayCircle, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";

export default function Uploads() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedType, setSelectedType] = useState<"gstr1" | "gstr2b" | "gstr3b">("gstr2b");
  const [file, setFile] = useState<File | null>(null);
  
  const uploadMutation = useUploadGstFile();
  const runReconMutation = useRunReconciliation();
  
  const { data: uploadStatus, refetch: refetchStatus } = useGetUploadStatus();
  
  const [reconResult, setReconResult] = useState<any>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    
    try {
      const text = await file.text();
      uploadMutation.mutate({
        data: {
          type: selectedType,
          fileName: file.name,
          content: text
        }
      }, {
        onSuccess: () => {
          toast({ title: "Upload successful", description: `${file.name} processed.` });
          setFile(null);
          if (fileInputRef.current) fileInputRef.current.value = '';
          refetchStatus();
        },
        onError: () => {
          toast({ title: "Upload failed", description: "Could not process file.", variant: "destructive" });
        }
      });
    } catch (err) {
      toast({ title: "Error reading file", variant: "destructive" });
    }
  };

  const handleRunRecon = () => {
    runReconMutation.mutate({}, {
      onSuccess: (res) => {
        setReconResult(res);
        toast({ title: "Reconciliation complete", description: `Processed ${res.invoicesProcessed} invoices.` });
      }
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Data Ingestion</h1>
        <p className="text-muted-foreground font-mono mt-1">GST RETURN UPLOADS & RECONCILIATION</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/20 shadow-[0_0_15px_rgba(var(--primary),0.05)]">
          <CardHeader>
            <CardTitle className="flex items-center"><UploadCloud className="h-5 w-5 mr-2 text-primary" /> Upload Return Data</CardTitle>
            <CardDescription>Upload raw CSV exports from the GST portal</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex gap-2 p-1 bg-secondary rounded-lg">
              {(["gstr1", "gstr2b", "gstr3b"] as const).map(type => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${selectedType === type ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  {type.toUpperCase()}
                </button>
              ))}
            </div>

            <div 
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${file ? 'border-primary/50 bg-primary/5' : 'border-border hover:border-primary/30 hover:bg-secondary/20'}`}
              onClick={() => !file && fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                accept=".csv" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileChange}
              />
              
              {file ? (
                <div className="flex flex-col items-center">
                  <File className="h-10 w-10 text-primary mb-3" />
                  <p className="font-medium text-sm">{file.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">{(file.size / 1024).toFixed(1)} KB</p>
                  <Button variant="ghost" size="sm" className="mt-4" onClick={(e) => { e.stopPropagation(); setFile(null); }}>
                    Remove
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center cursor-pointer">
                  <UploadCloud className="h-10 w-10 text-muted-foreground mb-3" />
                  <p className="font-medium text-sm">Click to select CSV file</p>
                  <p className="text-xs text-muted-foreground mt-1">Required format: Raw GST Portal Export</p>
                </div>
              )}
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              className="w-full group" 
              disabled={!file || uploadMutation.isPending}
              onClick={handleUpload}
            >
              {uploadMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <UploadCloud className="h-4 w-4 mr-2 group-hover:-translate-y-1 transition-transform" />}
              {uploadMutation.isPending ? "Uploading..." : `Upload ${selectedType.toUpperCase()}`}
            </Button>
          </CardFooter>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center"><PlayCircle className="h-5 w-5 mr-2" /> AI Reconciliation Engine</CardTitle>
              <CardDescription>Run the autonomous engine to detect mismatches</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">System Readiness</span>
                  <span className={uploadStatus && uploadStatus.uploaded ? "text-emerald-500" : "text-amber-500"}>
                    {uploadStatus && uploadStatus.uploaded ? "Ready" : "Data Required"}
                  </span>
                </div>
                <Progress value={uploadStatus && uploadStatus.uploaded ? 100 : 30} className="h-1.5" />
              </div>
              
              <div className="bg-secondary/50 rounded-md p-4 text-xs font-mono space-y-2">
                <div className="flex items-center text-muted-foreground">
                  <CheckCircle2 className="h-3 w-3 mr-2 text-emerald-500" />
                  Rules engine loaded
                </div>
                <div className="flex items-center text-muted-foreground">
                  <CheckCircle2 className="h-3 w-3 mr-2 text-emerald-500" />
                  Knowledge graph synced
                </div>
                {uploadStatus && !uploadStatus.uploaded && (
                  <div className="flex items-center text-amber-500">
                    <AlertTriangle className="h-3 w-3 mr-2" />
                    Awaiting fresh return data
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                variant="default" 
                className="w-full shadow-[0_0_20px_rgba(var(--primary),0.3)] bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={handleRunRecon}
                disabled={runReconMutation.isPending}
              >
                {runReconMutation.isPending ? (
                  <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Processing Data...</>
                ) : (
                  <><PlayCircle className="h-4 w-4 mr-2" /> Initialize Auto-Reconciliation</>
                )}
              </Button>
            </CardFooter>
          </Card>
          
          {reconResult && (
            <Card className="border-emerald-500/30 bg-emerald-500/5">
              <CardContent className="p-6">
                <h3 className="font-bold text-emerald-500 flex items-center mb-4">
                  <CheckCircle2 className="h-5 w-5 mr-2" /> Run Complete
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Invoices</p>
                    <p className="text-2xl font-mono">{reconResult.invoicesProcessed}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Mismatches</p>
                    <p className="text-2xl font-mono text-amber-500">{reconResult.mismatchesFound}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Cases Created</p>
                    <p className="text-2xl font-mono text-destructive">{reconResult.casesCreated}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">ITC At Risk</p>
                    <p className="text-2xl font-mono text-primary">₹{(reconResult.itcAtRisk).toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}