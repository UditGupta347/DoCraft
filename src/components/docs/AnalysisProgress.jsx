import React from 'react';
import { motion } from 'framer-motion';
import { 
  FolderSearch, Code2, Network, Cpu, 
  CheckCircle2, Loader2, Sparkles 
} from 'lucide-react';

const steps = [
  { id: 'structure', label: 'Scanning repository structure', icon: FolderSearch },
  { id: 'techstack', label: 'Detecting tech stack', icon: Code2 },
  { id: 'apis', label: 'Identifying APIs & endpoints', icon: Network },
  { id: 'logic', label: 'Analyzing core logic', icon: Cpu },
  { id: 'generate', label: 'Generating documentation', icon: Sparkles }
];

export default function AnalysisProgress({ currentStep, isComplete }) {
  const getStepStatus = (stepIndex) => {
    if (isComplete) return 'complete';
    if (stepIndex < currentStep) return 'complete';
    if (stepIndex === currentStep) return 'active';
    return 'pending';
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-8 border border-slate-700/50 shadow-2xl">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
          <Cpu className="w-6 h-6 text-blue-400" />
        </div>
        <div>
          <h3 className="text-xl font-semibold text-white">Analyzing Project</h3>
          <p className="text-slate-400 text-sm">This may take a moment...</p>
        </div>
      </div>

      <div className="space-y-4">
        {steps.map((step, index) => {
          const status = getStepStatus(index);
          const Icon = step.icon;
          
          return (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`relative flex items-center gap-4 p-4 rounded-xl transition-all duration-300 ${
                status === 'active' 
                  ? 'bg-blue-500/10 border border-blue-500/30' 
                  : status === 'complete'
                  ? 'bg-emerald-500/10 border border-emerald-500/20'
                  : 'bg-slate-800/30 border border-slate-700/30'
              }`}
            >
              {}
              {index < steps.length - 1 && (
                <div className={`absolute left-8 top-14 w-0.5 h-8 ${
                  status === 'complete' ? 'bg-emerald-500/50' : 'bg-slate-700'
                }`} />
              )}

              <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                status === 'active' 
                  ? 'bg-blue-500' 
                  : status === 'complete'
                  ? 'bg-emerald-500'
                  : 'bg-slate-700'
              }`}>
                {status === 'active' ? (
                  <Loader2 className="w-5 h-5 text-white animate-spin" />
                ) : status === 'complete' ? (
                  <CheckCircle2 className="w-5 h-5 text-white" />
                ) : (
                  <Icon className="w-5 h-5 text-slate-400" />
                )}
              </div>

              <div className="flex-1">
                <p className={`font-medium ${
                  status === 'active' 
                    ? 'text-blue-400' 
                    : status === 'complete'
                    ? 'text-emerald-400'
                    : 'text-slate-400'
                }`}>
                  {step.label}
                </p>
              </div>

              {status === 'active' && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="flex gap-1"
                >
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                      className="w-2 h-2 rounded-full bg-blue-400"
                    />
                  ))}
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {}
      <div className="mt-8">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-slate-400">Progress</span>
          <span className="text-blue-400 font-medium">
            {isComplete ? '100%' : Math.round((currentStep / steps.length) * 100)}%
          </span>
        </div>
        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: isComplete ? '100%' : `${(currentStep / steps.length) * 100}%` }}
            transition={{ duration: 0.5 }}
            className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full"
          />
        </div>
      </div>
    </div>
  );
}