import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  FileText, GitBranch, Server, FolderTree,
  Rocket, Download, ExternalLink, Copy, Check, AlertTriangle
} from 'lucide-react';
import CodeBlock from './CodeBlock';
import DiagramViewer from './DiagramViewer';
import { toast } from 'sonner';

const WarningBanner = () => (
  <div className="flex items-center gap-3 p-4 mb-6 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
    <AlertTriangle className="w-5 h-5 shrink-0" />
    <div className="text-sm font-medium">
      ⚠️ Inferred from code, verify manually
    </div>
  </div>
);

export default function DocumentationTabs({ documentation }) {
  const [copiedSection, setCopiedSection] = useState(null);

  const handleCopy = async (content, section) => {
    await navigator.clipboard.writeText(content);
    setCopiedSection(section);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const handleDownloadAll = () => {
    const allContent = `
# ${documentation.projectName || 'Project'} Documentation

${documentation.readme || ''}

---

## Architecture

\`\`\`mermaid
${documentation.architecture || ''}
\`\`\`

---

## API Documentation

${documentation.apiDocs || 'No API documentation available.'}

---

## Folder Structure

${documentation.folderStructure || ''}

---

## Setup Guide

${documentation.setupGuide || ''}
    `.trim();

    const blob = new Blob([allContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${documentation.projectName || 'project'}-documentation.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Documentation downloaded!');
  };

  const tabs = [
    { id: 'readme', label: 'README', icon: FileText, content: documentation.readme },
    { id: 'architecture', label: 'Architecture', icon: GitBranch, content: documentation.architecture },
    { id: 'api', label: 'API Docs', icon: Server, content: documentation.apiDocs },
    { id: 'structure', label: 'Folder Structure', icon: FolderTree, content: documentation.folderStructure },
    { id: 'setup', label: 'Setup Guide', icon: Rocket, content: documentation.setupGuide }
  ];

  return (
    <div className="space-y-4">
      {}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Generated Documentation</h2>
        <div className="flex items-center gap-2">
          <Button
            onClick={handleDownloadAll}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            <Download className="w-4 h-4 mr-2" />
            Download All
          </Button>
          <Button
            variant="outline"
            onClick={() => window.open('https://mermaid.live', '_blank')}
            className="border-slate-600 text-slate-300 hover:bg-slate-800"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            Open Mermaid Editor
          </Button>
        </div>
      </div>

      {}
      <Card className="border-0 shadow-2xl bg-gradient-to-br from-slate-900 to-slate-800 overflow-hidden">
        <Tabs defaultValue="readme">
          <div className="border-b border-slate-700/50 px-4 pt-4">
            <TabsList className="bg-slate-800/50 border border-slate-700/50 p-1 h-auto flex-wrap">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <TabsTrigger
                    key={tab.id}
                    value={tab.id}
                    disabled={!tab.content}
                    className="data-[state=active]:bg-blue-600 data-[state=active]:text-white px-4 py-2.5 text-slate-300 disabled:opacity-50"
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {tab.label}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </div>

          <CardContent className="p-6">
            {}
            <TabsContent value="readme" className="mt-0">
              {documentation.hallucinationGuard?.readme && <WarningBanner />}
              <div className="flex justify-end mb-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleCopy(documentation.readme, 'readme')}
                  className="text-slate-400 hover:text-white"
                >
                  {copiedSection === 'readme' ? (
                    <Check className="w-4 h-4 mr-1 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4 mr-1" />
                  )}
                  Copy README
                </Button>
              </div>
              <CodeBlock
                code={documentation.readme}
                language="markdown"
                filename="README.md"
                showDownload
              />
            </TabsContent>

            {}
            <TabsContent value="architecture" className="mt-0">
              {documentation.hallucinationGuard?.architecture && <WarningBanner />}
              <DiagramViewer mermaidCode={documentation.architecture} />
            </TabsContent>

            {}
            <TabsContent value="api" className="mt-0">
              {documentation.apiDocs && documentation.hallucinationGuard?.apiDocs && <WarningBanner />}
              {documentation.apiDocs ? (
                <>
                  <div className="flex justify-end mb-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy(documentation.apiDocs, 'api')}
                      className="text-slate-400 hover:text-white"
                    >
                      {copiedSection === 'api' ? (
                        <Check className="w-4 h-4 mr-1 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4 mr-1" />
                      )}
                      Copy
                    </Button>
                  </div>
                  <CodeBlock
                    code={documentation.apiDocs}
                    language="markdown"
                    filename="API.md"
                    showDownload
                  />
                </>
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <Server className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No API endpoints detected in this project</p>
                </div>
              )}
            </TabsContent>

            {}
            <TabsContent value="structure" className="mt-0">
              {documentation.hallucinationGuard?.folderStructure && <WarningBanner />}
              <div className="flex justify-end mb-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleCopy(documentation.folderStructure, 'structure')}
                  className="text-slate-400 hover:text-white"
                >
                  {copiedSection === 'structure' ? (
                    <Check className="w-4 h-4 mr-1 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4 mr-1" />
                  )}
                  Copy
                </Button>
              </div>
              <CodeBlock
                code={documentation.folderStructure}
                language="text"
                filename="STRUCTURE.md"
                showDownload
              />
            </TabsContent>

            {}
            <TabsContent value="setup" className="mt-0">
              {documentation.hallucinationGuard?.setupGuide && <WarningBanner />}
              <div className="flex justify-end mb-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleCopy(documentation.setupGuide, 'setup')}
                  className="text-slate-400 hover:text-white"
                >
                  {copiedSection === 'setup' ? (
                    <Check className="w-4 h-4 mr-1 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4 mr-1" />
                  )}
                  Copy
                </Button>
              </div>
              <CodeBlock
                code={documentation.setupGuide}
                language="markdown"
                filename="SETUP.md"
                showDownload
              />
            </TabsContent>
          </CardContent>
        </Tabs>
      </Card>
    </div>
  );
}