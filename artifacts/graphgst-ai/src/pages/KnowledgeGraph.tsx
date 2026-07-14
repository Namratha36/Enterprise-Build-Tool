import { useGetKnowledgeGraph } from "@workspace/api-client-react";
import { useCallback, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  Handle,
  Position
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Network, Briefcase, FileText, CheckSquare, Clock, ShieldAlert } from "lucide-react";
import { useGetKnowledgeGraphNode } from "@workspace/api-client-react";

// Custom Node Component
const CustomNode = ({ data }: any) => {
  const getIcon = (type: string) => {
    switch(type) {
      case 'vendor': return <Briefcase className="h-4 w-4 text-primary" />;
      case 'invoice': return <FileText className="h-4 w-4 text-blue-400" />;
      case 'compliance_case': return <ShieldAlert className="h-4 w-4 text-destructive" />;
      case 'approval': return <CheckSquare className="h-4 w-4 text-amber-500" />;
      case 'task': return <Clock className="h-4 w-4 text-emerald-500" />;
      default: return <Network className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getBorderColor = (type: string) => {
    switch(type) {
      case 'vendor': return 'border-primary/50 bg-primary/5';
      case 'invoice': return 'border-blue-400/50 bg-blue-400/5';
      case 'compliance_case': return 'border-destructive/50 bg-destructive/5';
      case 'approval': return 'border-amber-500/50 bg-amber-500/5';
      case 'task': return 'border-emerald-500/50 bg-emerald-500/5';
      default: return 'border-border bg-card';
    }
  };

  return (
    <div className={`px-4 py-2 shadow-md rounded-md border ${getBorderColor(data.type)} backdrop-blur-sm min-w-[150px]`}>
      <Handle type="target" position={Position.Top} className="w-2 h-2 bg-muted-foreground/50 border-none" />
      <div className="flex items-center">
        <div className="mr-2">{getIcon(data.type)}</div>
        <div>
          <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{data.type.replace('_', ' ')}</div>
          <div className="text-sm font-bold text-foreground">{data.label}</div>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-2 h-2 bg-muted-foreground/50 border-none" />
    </div>
  );
};

const nodeTypes = {
  custom: CustomNode,
};

export default function KnowledgeGraph() {
  const { data: graphData, isLoading } = useGetKnowledgeGraph();
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const { data: nodeDetail, isLoading: detailLoading } = useGetKnowledgeGraphNode(selectedNodeId as string, {
    query: { enabled: !!selectedNodeId }
  });

  // Extremely basic automatic layout (in a real app, we'd use d3-force or dagre)
  const initialNodes: Node[] = useMemo(() => {
    if (!graphData) return [];
    
    // Group by type for layered layout
    const layers: Record<string, any[]> = {
      buyer: [],
      vendor: [],
      invoice: [],
      compliance_case: [],
      task: [],
      approval: [],
      resolution: []
    };
    
    graphData.nodes.forEach(n => {
      if (layers[n.type]) layers[n.type].push(n);
      else layers['task'].push(n); // fallback
    });

    const nodes: Node[] = [];
    let y = 0;
    
    Object.keys(layers).forEach(type => {
      const typeNodes = layers[type];
      if (typeNodes.length === 0) return;
      
      const width = typeNodes.length * 200;
      let x = -width / 2;
      
      typeNodes.forEach(n => {
        nodes.push({
          id: n.id,
          type: 'custom',
          position: { x, y },
          data: { label: n.label, type: n.type, ...n.data }
        });
        x += 200;
      });
      y += 150;
    });
    
    return nodes;
  }, [graphData]);

  const initialEdges: Edge[] = useMemo(() => {
    if (!graphData) return [];
    return graphData.edges.map(e => ({
      id: e.id,
      source: e.source,
      target: e.target,
      label: e.relation,
      labelStyle: { fill: 'hsl(var(--muted-foreground))', fontSize: 10, fontFamily: 'monospace' },
      labelBgStyle: { fill: 'hsl(var(--background))', fillOpacity: 0.8 },
      style: { stroke: 'hsl(var(--border))', strokeWidth: 1.5 },
      animated: e.relation === 'triggers' || e.relation === 'requires'
    }));
  }, [graphData]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Update state when data loads
  useMemo(() => {
    if (initialNodes.length) setNodes(initialNodes);
    if (initialEdges.length) setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  const onNodeClick = useCallback((_: any, node: Node) => {
    setSelectedNodeId(node.id);
  }, []);

  return (
    <div className="space-y-6 max-w-[1800px] mx-auto h-[calc(100vh-8rem)] flex flex-col">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">System Knowledge Graph</h1>
        <p className="text-muted-foreground font-mono mt-1">ENTITY RELATIONSHIPS & IMPACT TRACING</p>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 h-full min-h-0">
        <Card className="lg:col-span-3 border-primary/20 shadow-[0_0_20px_rgba(var(--primary),0.05)] overflow-hidden relative bg-black/5 dark:bg-black/20">
          {isLoading ? (
            <div className="h-full w-full flex items-center justify-center">
              <Skeleton className="h-full w-full opacity-20" />
            </div>
          ) : (
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onNodeClick={onNodeClick}
              nodeTypes={nodeTypes}
              fitView
              attributionPosition="bottom-right"
              className="dark"
            >
              <Background color="hsl(var(--muted))" gap={16} size={1} />
              <Controls className="bg-background border-border fill-foreground" />
            </ReactFlow>
          )}
        </Card>

        <Card className="flex flex-col overflow-hidden">
          <CardHeader className="border-b border-border bg-card">
            <CardTitle className="text-lg">Entity Inspector</CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex-1 overflow-y-auto">
            {!selectedNodeId ? (
              <div className="p-8 text-center text-muted-foreground flex flex-col items-center">
                <Network className="h-12 w-12 opacity-20 mb-4" />
                <p>Select a node in the graph to inspect its properties and impact.</p>
              </div>
            ) : detailLoading || !nodeDetail ? (
              <div className="p-6 space-y-4">
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
            ) : (
              <div className="p-6 space-y-6">
                <div>
                  <Badge variant="outline" className="mb-2 uppercase text-[10px] font-mono tracking-widest">{nodeDetail.node.type.replace('_', ' ')}</Badge>
                  <h3 className="text-xl font-bold">{nodeDetail.node.label}</h3>
                </div>

                <div>
                  <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-2 border-b border-border pb-1">Business Impact</h4>
                  <p className="text-sm font-medium text-primary">{nodeDetail.businessImpact}</p>
                </div>

                <div>
                  <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-2 border-b border-border pb-1">Current Workflow</h4>
                  <p className="text-sm">{nodeDetail.currentWorkflow}</p>
                </div>

                <div>
                  <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-2 border-b border-border pb-1">Direct Relationships</h4>
                  <ul className="space-y-2">
                    {nodeDetail.relationships.map((rel: string, i: number) => (
                      <li key={i} className="text-xs font-mono bg-secondary/50 p-2 rounded border border-border/50">
                        {rel}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-2 border-b border-border pb-1">Raw Data</h4>
                  <pre className="text-[10px] font-mono bg-black/40 text-emerald-400 p-3 rounded overflow-x-auto">
                    {JSON.stringify(nodeDetail.node.data, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}