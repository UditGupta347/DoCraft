import React from 'react';
import { motion } from 'framer-motion';
import { FileCode, Loader2, Zap, Layout, Link2, Terminal } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ReactMarkdown from 'react-markdown';

export default function FileExplainer({ filePath, explanation, isLoading }) {
    if (!filePath && !isLoading) {
        return (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-4 min-h-[400px] border-2 border-dashed border-slate-800 rounded-xl bg-slate-900/20">
                <FileCode className="w-12 h-12 opacity-20" />
                <p>Select a file from the tree to see its deep analysis</p>
            </div>
        );
    }

    if (isLoading) {
        const fileName = (filePath || "").split('/').pop() || "file";
        return (
            <div className="h-full flex flex-col items-center justify-center min-h-[400px] bg-slate-900/50 border border-slate-800 rounded-xl">
                <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
                <p className="text-slate-300 font-medium">Architecting explanation for {fileName}...</p>
                <p className="text-xs text-slate-500 mt-2 italic">Analyzing logic dependencies and purpose</p>
            </div>
        );
    }

    const ensureString = (val) => {
        if (typeof val === 'string') return val;
        if (val === null || val === undefined) return "";
        try {
            return JSON.stringify(val, null, 2);
        } catch (e) {
            return String(val);
        }
    };

    const safeExplanation = {
        purpose: ensureString(explanation?.purpose || "No purpose provided by AI."),
        logic: ensureString(explanation?.logic || "No logic breakdown provided."),
        interactions: ensureString(explanation?.interactions || "No interactions described."),
        pseudocode: ensureString(explanation?.pseudocode || "No pseudocode available.")
    };

    const sections = [
        { icon: Layout, title: "Purpose", content: safeExplanation.purpose, color: "text-blue-400" },
        { icon: Zap, title: "Main Logic", content: safeExplanation.logic, color: "text-amber-400" },
        { icon: Link2, title: "Interactions", content: safeExplanation.interactions, color: "text-purple-400" },
        { icon: Terminal, title: "Simplified Pseudocode", content: safeExplanation.pseudocode, color: "text-emerald-400", isCode: true }
    ];

    const safeFilePath = String(filePath || "");
    const fileName = safeFilePath.split('/').pop() || "file";

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
        >
            <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <FileCode className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-white truncate max-w-[400px]">{fileName}</h2>
                    <p className="text-xs text-slate-500">{safeFilePath}</p>
                </div>
            </div>

            <div className="grid gap-6">
                {sections.map((section, idx) => {
                    const Icon = section.icon || Terminal;
                    return (
                        <Card key={idx} className="bg-slate-900/50 border-slate-800 shadow-xl overflow-hidden hover:border-slate-700/50 transition-colors">
                            <CardHeader className="py-3 px-4 bg-slate-800/30 flex flex-row items-center gap-2 border-b border-slate-800">
                                <Icon className={`w-4 h-4 ${section.color || 'text-slate-400'}`} />
                                <CardTitle className="text-sm font-semibold text-slate-300 tracking-wide uppercase">
                                    {section.title || "Section"}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-4">
                                {section.isCode ? (
                                    <div className="bg-slate-950/80 rounded-lg p-4 font-mono text-sm text-emerald-300/90 border border-emerald-500/10 leading-relaxed overflow-x-auto">
                                        <pre className="whitespace-pre-wrap">{ensureString(section.content)}</pre>
                                    </div>
                                ) : (
                                    <div className="text-slate-300 text-sm leading-relaxed prose prose-invert prose-slate max-w-none">
                                        <ReactMarkdown>{ensureString(section.content)}</ReactMarkdown>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </motion.div>
    );
}
