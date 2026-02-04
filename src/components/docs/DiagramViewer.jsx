import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, Check, GitBranch, Layers, ArrowRightLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function DiagramViewer({ mermaidCode, title = "Architecture Diagram" }) {
  const [copied, setCopied] = useState(false);
  const [view, setView] = useState('visual');

  const handleCopy = async () => {
    await navigator.clipboard.writeText(mermaidCode);
    setCopied(true);
    toast.success('Mermaid code copied!');
    setTimeout(() => setCopied(false), 2000);
  };


  const renderSimpleDiagram = () => {
    const lines = mermaidCode.split('\n').filter(line => line.trim());
    const nodes = [];
    const connections = [];

    lines.forEach(line => {

      const arrowMatch = line.match(/(\w+)\s*-->\s*(\w+)/);
      const labelArrowMatch = line.match(/(\w+)\s*-->\|([^|]+)\|\s*(\w+)/);
      const nodeMatch = line.match(/(\w+)\[([^\]]+)\]/);

      if (labelArrowMatch) {
        connections.push({
          from: labelArrowMatch[1],
          to: labelArrowMatch[3],
          label: labelArrowMatch[2]
        });
      } else if (arrowMatch) {
        connections.push({
          from: arrowMatch[1],
          to: arrowMatch[2]
        });
      }

      if (nodeMatch) {
        nodes.push({
          id: nodeMatch[1],
          label: nodeMatch[2]
        });
      }
    });


    const allNodeIds = new Set([
      ...nodes.map(n => n.id),
      ...connections.flatMap(c => [c.from, c.to])
    ]);

    const nodeLabels = {};
    nodes.forEach(n => nodeLabels[n.id] = n.label);

    return (
      <div className="p-6 bg-slate-900/50 rounded-xl border border-slate-700/50">
        <div className="flex flex-wrap gap-4 justify-center items-center min-h-[200px]">
          {Array.from(allNodeIds).map((nodeId, index) => (
            <div key={nodeId} className="flex items-center gap-3">
              <div className="px-4 py-3 bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/30 rounded-lg text-white font-medium">
                {nodeLabels[nodeId] || nodeId}
              </div>
              {index < allNodeIds.size - 1 && (
                <ArrowRightLeft className="w-5 h-5 text-slate-500" />
              )}
            </div>
          ))}
        </div>
        
        {connections.length > 0 && (
          <div className="mt-6 pt-6 border-t border-slate-700/50">
            <p className="text-sm text-slate-400 mb-3">Data Flow:</p>
            <div className="space-y-2">
              {connections.map((conn, idx) => (
                <div key={idx} className="flex items-center gap-2 text-sm text-slate-300">
                  <span className="text-blue-400">{conn.from}</span>
                  <span className="text-slate-500">→</span>
                  {conn.label && (
                    <>
                      <span className="text-emerald-400 text-xs bg-emerald-500/10 px-2 py-0.5 rounded">
                        {conn.label}
                      </span>
                      <span className="text-slate-500">→</span>
                    </>
                  )}
                  <span className="text-purple-400">{conn.to}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <Card className="border-0 shadow-xl bg-gradient-to-br from-slate-900 to-slate-800">
      <CardHeader className="border-b border-slate-700/50">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-purple-400" />
            {title}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="text-slate-400 hover:text-white"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <Tabs value={view} onValueChange={setView}>
          <TabsList className="bg-slate-800/50 border border-slate-700/50 mb-4">
            <TabsTrigger value="visual" className="data-[state=active]:bg-blue-600">
              <Layers className="w-4 h-4 mr-2" />
              Visual
            </TabsTrigger>
            <TabsTrigger value="code" className="data-[state=active]:bg-blue-600">
              <GitBranch className="w-4 h-4 mr-2" />
              Mermaid Code
            </TabsTrigger>
          </TabsList>

          <TabsContent value="visual" className="mt-0">
            {renderSimpleDiagram()}
            <p className="text-xs text-slate-500 mt-4 text-center">
              💡 Copy the Mermaid code and paste it in mermaid.live for a full interactive diagram
            </p>
          </TabsContent>

          <TabsContent value="code" className="mt-0">
            <div className="bg-slate-950 rounded-xl p-4 border border-slate-800">
              <pre className="text-sm text-slate-300 font-mono whitespace-pre-wrap">
                {mermaidCode}
              </pre>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}