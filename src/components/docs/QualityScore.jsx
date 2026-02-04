import React from 'react';
import { motion } from 'framer-motion';
import {
    Trophy, AlertTriangle, CheckCircle2,
    BarChart3, FileWarning, HelpCircle
} from 'lucide-react';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

export default function QualityScore({ scoring }) {
    if (!scoring) return null;

    const { overallScore, metrics, missingSections } = scoring;

    const getScoreColor = (score) => {
        if (score >= 90) return 'text-emerald-400';
        if (score >= 70) return 'text-blue-400';
        if (score >= 50) return 'text-amber-400';
        return 'text-rose-400';
    };

    const getProgressColor = (score) => {
        if (score >= 90) return 'bg-emerald-500';
        if (score >= 70) return 'bg-blue-500';
        if (score >= 50) return 'bg-amber-500';
        return 'bg-rose-500';
    };

    return (
        <div className="bg-slate-900/50 border border-slate-700/50 rounded-2xl overflow-hidden mt-6">
            <div className="p-6 border-b border-slate-700/50 flex items-center justify-between bg-gradient-to-r from-blue-500/5 to-purple-500/5">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/20 rounded-lg">
                        <Trophy className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                        <h3 className="text-white font-semibold">Documentation Quality</h3>
                        <p className="text-slate-400 text-xs">AI-driven completeness & readability audit</p>
                    </div>
                </div>
                <div className="text-center">
                    <div className={`text-3xl font-bold ${getScoreColor(overallScore)}`}>
                        {overallScore}%
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Overall Score</div>
                </div>
            </div>

            <div className="p-6 grid md:grid-cols-2 gap-8">
                {}
                <div className="space-y-6">
                    <div className="flex items-center gap-2 text-slate-300 text-sm font-medium mb-4">
                        <BarChart3 className="w-4 h-4" />
                        Core Metrics
                    </div>

                    {Object.entries(metrics).map(([key, data]) => (
                        <div key={key} className="space-y-2">
                            <div className="flex justify-between items-center text-sm">
                                <div className="flex items-center gap-2">
                                    <span className="capitalize text-slate-300">{key}</span>
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <HelpCircle className="w-3 h-3 text-slate-500" />
                                            </TooltipTrigger>
                                            <TooltipContent className="bg-slate-800 border-slate-700 text-slate-300 text-xs max-w-[200px]">
                                                {data.comment}
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </div>
                                <span className={`font-medium ${getScoreColor(data.score)}`}>{data.score}%</span>
                            </div>
                            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${data.score}%` }}
                                    transition={{ duration: 1, ease: "easeOut" }}
                                    className={`h-full ${getProgressColor(data.score)}`}
                                />
                            </div>
                        </div>
                    ))}
                </div>

                {}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 text-slate-300 text-sm font-medium mb-4">
                        <FileWarning className="w-4 h-4" />
                        Missing Critical Info
                    </div>

                    <div className="space-y-2">
                        {missingSections && missingSections.length > 0 ? (
                            missingSections.map((section, idx) => (
                                <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-rose-500/5 border border-rose-500/10 group hover:bg-rose-500/10 transition-colors">
                                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                                    <span className="text-sm text-slate-300 group-hover:text-rose-200 transition-colors">{section}</span>
                                </div>
                            ))
                        ) : (
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                <span className="text-sm text-slate-300">No missing critical sections!</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="px-6 py-4 bg-slate-800/30 border-t border-slate-700/50">
                <p className="text-[11px] text-slate-500 italic text-center">
                    "This score is based on industry standards for technical documentation, including accessibility, structural depth, and clarity."
                </p>
            </div>
        </div>
    );
}
