import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchData } from '@/api/apiClient';
import { Sparkles, FileText, Code2, Zap, ArrowRight, BookOpen } from 'lucide-react';
import { Button } from "@/components/ui/button";
import RepoInput from '../components/docs/RepoInput';
import ConfigPanel from '../components/docs/ConfigPanel';
import AnalysisProgress from '../components/docs/AnalysisProgress';
import AnalysisResults from '../components/docs/AnalysisResults';
import DocumentationTabs from '../components/docs/DocumentationTabs';
import GitHubPanel from '../components/docs/GitHubPanel';
import FileTreeExplorer from '../components/docs/FileTreeExplorer';
import FileExplainer from '../components/docs/FileExplainer';
import { toast } from 'sonner';

export default function Home() {
  const [config, setConfig] = useState({
    targetAudience: 'intermediate',
    tone: 'professional',
    projectType: 'auto-detect'
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [documentation, setDocumentation] = useState(null);
  const [githubConnection, setGithubConnection] = useState(null);
  const [rawFiles, setRawFiles] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileExplanation, setFileExplanation] = useState(null);
  const [isExplainingFile, setIsExplainingFile] = useState(false);

  const handleRepoSubmit = async (repoData) => {
    setIsAnalyzing(true);
    setCurrentStep(0);
    setAnalysisResult(null);
    setDocumentation(null);
    setRawFiles(repoData.rawFiles || {});

    setCurrentStep(0);
    await new Promise(r => setTimeout(r, 800));

    setCurrentStep(1);
    await new Promise(r => setTimeout(r, 800));

    setCurrentStep(2);
    await new Promise(r => setTimeout(r, 800));

    setCurrentStep(3);
    await new Promise(r => setTimeout(r, 800));

    setCurrentStep(4);

    let codeContext = "";
    if (repoData.content) {
      const truncatedContent = repoData.content.length > 35000 ? repoData.content.substring(0, 35000) + "\n...(truncated)..." : repoData.content;
      codeContext = `Codebase content:\n${truncatedContent}`;
    } else if (repoData.type === 'github_url') {
      codeContext = `Repository URL: ${repoData.url}`;
    }

    const prompt = `You are a technical documentation architect. Generate comprehensive documentation for the provided codebase.

    ${codeContext}

    Configuration:
    - Target Audience: ${config.targetAudience}
    - Tone: ${config.tone}
    - Input Mode: ${repoData.type}

    Requirements:
    1. Analyze the provided code files.
    2. Provide a single JSON object.
    
    Structure:
    {
      "analysis": {
        "projectType": "Verified category",
        "projectName": "Name",
        "projectDescription": "Technical summary",
        "apiCount": total_endpoints,
        "moduleCount": total_modules,
        "complexity": "Low/Medium/High",
        "techStack": {
          "languages": ["Languages"],
          "frameworks": ["Frameworks"],
          "databases": ["Databases"],
          "tools": ["Tools"]
        },
        "keyFeatures": ["Features"],
        "technicalInsights": ["Observations"],
        "qualityScoring": {
          "overallScore": 0-100,
          "metrics": {
            "completeness": { "score": 0-100, "comment": "Justification" },
            "readability": { "score": 0-100, "comment": "Justification" },
            "consistency": { "score": 0-100, "comment": "Justification" }
          },
          "missingSections": ["Gaps"]
        },
        "audioOverview": "Conversational script for walkthrough.",
        "hallucinationGuard": {
          "readme": boolean,
          "architecture": boolean,
          "apiDocs": boolean,
          "folderStructure": boolean,
          "setupGuide": boolean
        }
      },
      "readme": "Detailed README.",
      "architecture": "Mermaid diagram.",
      "apiDocs": "API documentation.",
      "folderStructure": "Mapping of project hierarchy.",
      "setupGuide": "Step-by-step guide."
    }`;

    try {
      const result = await fetchData({ prompt, jsonMode: true });

      setAnalysisResult(result.analysis);
      setDocumentation({
        projectName: result.analysis?.projectName,
        readme: result.readme,
        architecture: result.architecture,
        apiDocs: result.apiDocs,
        folderStructure: result.folderStructure,
        setupGuide: result.setupGuide,
        hallucinationGuard: result.analysis?.hallucinationGuard || {}
      });

    } catch (error) {
      console.error("Documentation generation failed:", error);
      toast.error(error.message || "Failed to generate documentation.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileExplain = async (path) => {
    if (!rawFiles[path]) return;

    setSelectedFile(path);
    setIsExplainingFile(true);
    setFileExplanation(null);

    const prompt = `Explain this specific file from the project in depth.

    FILE PATH: ${path}
    FILE CONTENT:
    ${rawFiles[path].length > 30000 ? rawFiles[path].substring(0, 30000) + "\n...(truncated)..." : rawFiles[path]}

    Please provide a JSON response:
    {
      "purpose": "Summary of why this file exists.",
      "logic": "Breakdown of the main logic.",
      "interactions": "How this file interacts with other parts.",
      "pseudocode": "Simplified version of the logic."
    }`;

    try {
      const result = await fetchData({ prompt, jsonMode: true });
      setFileExplanation(result);
    } catch (error) {
      console.error("File explanation failed:", error);
      toast.error("Failed to explain file.");
    } finally {
      setIsExplainingFile(false);
    }
  };

  const features = [
    { icon: FileText, title: 'Project Overview', desc: 'Detailed features and setup guides' },
    { icon: Code2, title: 'System Architecture', desc: 'Visual representation of data flow' },
    { icon: Zap, title: 'Technical Specs', desc: 'Auto-detected modules and schemas' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-transparent to-transparent" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute top-20 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-6 pt-16 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm mb-6">
              <Sparkles className="w-4 h-4" />
              Dynamic Documentation Suite
            </div>

            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 tracking-tight">
              Project Navigator<br />
              <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 text-transparent bg-clip-text">
                Insights
              </span>
            </h1>

            <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-8">
              Transform any repository into professional documentation in seconds.
            </p>

            <div className="flex flex-wrap justify-center gap-4 mb-12">
              {features.map((feature, idx) => {
                const Icon = feature.icon;
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex items-center gap-3 px-5 py-3 rounded-xl bg-slate-800/50 border border-slate-700/50"
                  >
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-blue-400" />
                    </div>
                    <div className="text-left">
                      <p className="text-white font-medium">{feature.title}</p>
                      <p className="text-xs text-slate-500">{feature.desc}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            {!isAnalyzing && !documentation ? (
              <motion.div
                key="input"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid lg:grid-cols-3 gap-6"
              >
                <div className="lg:col-span-2 space-y-6">
                  <RepoInput onRepoSubmit={handleRepoSubmit} isLoading={isAnalyzing} />
                  <GitHubPanel
                    onConnect={setGithubConnection}
                    isConnected={!!githubConnection}
                    connectionData={githubConnection}
                  />
                </div>
                <div className="space-y-6">
                  <ConfigPanel config={config} setConfig={setConfig} />
                </div>
              </motion.div>
            ) : isAnalyzing ? (
              <motion.div
                key="progress"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-2xl mx-auto"
              >
                <AnalysisProgress currentStep={currentStep} isComplete={false} />
              </motion.div>
            ) : documentation ? (
              <motion.div
                key="results"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                <div className="flex justify-end">
                  <Button
                    onClick={() => {
                      setDocumentation(null);
                      setAnalysisResult(null);
                    }}
                    variant="outline"
                    className="border-slate-600 text-slate-300 hover:bg-slate-800"
                  >
                    <ArrowRight className="w-4 h-4 mr-2 rotate-180" />
                    Run Another Analysis
                  </Button>
                </div>

                <AnalysisResults
                  analysis={analysisResult}
                  documentation={documentation}
                  githubConnection={githubConnection}
                />

                <DocumentationTabs documentation={documentation} />

                <div className="space-y-6 pt-12 border-t border-slate-800">
                  <div className="flex flex-col gap-2">
                    <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                      <Code2 className="w-8 h-8 text-blue-500" />
                      Detailed Code Exploration
                    </h2>
                    <p className="text-slate-400">
                      Explore your project structure and get expert explanations for any specific file.
                    </p>
                  </div>

                  <div className="grid lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-2">
                      <FileTreeExplorer
                        files={rawFiles}
                        onFileSelect={handleFileExplain}
                        selectedFile={selectedFile}
                      />
                    </div>
                    <div className="lg:col-span-3">
                      <FileExplainer
                        filePath={selectedFile}
                        explanation={fileExplanation}
                        isLoading={isExplainingFile}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      <footer className="border-t border-slate-800/50 mt-20">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-slate-400">
              <BookOpen className="w-5 h-5" />
              <span className="font-medium">Doc Navigator</span>
            </div>
            <p className="text-sm text-slate-500">
              Generate professional documentation for any project
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}