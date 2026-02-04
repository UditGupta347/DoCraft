import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Settings2, Users, MessageSquare, Layers } from 'lucide-react';

export default function ConfigPanel({ config, setConfig }) {
  const audiences = [
    { value: 'beginner', label: 'Beginner', desc: 'Simple explanations, more examples' },
    { value: 'intermediate', label: 'Intermediate', desc: 'Balanced detail level' },
    { value: 'enterprise', label: 'Enterprise', desc: 'Detailed, compliance-focused' }
  ];

  const tones = [
    { value: 'simple', label: 'Simple', desc: 'Clear and straightforward' },
    { value: 'professional', label: 'Professional', desc: 'Polished and detailed' },
    { value: 'enterprise', label: 'Enterprise', desc: 'Formal and comprehensive' }
  ];

  const projectTypes = [
    { value: 'auto-detect', label: 'Auto-Detect', desc: 'Let AI determine' },
    { value: 'frontend', label: 'Frontend', desc: 'React, Vue, Angular, etc.' },
    { value: 'backend', label: 'Backend', desc: 'APIs, servers, databases' },
    { value: 'full-stack', label: 'Full-Stack', desc: 'Complete web apps' },
    { value: 'ml', label: 'ML/AI', desc: 'Machine learning projects' },
    { value: 'system-design', label: 'System Design', desc: 'Infrastructure & DevOps' }
  ];

  const OptionCard = ({ option, isSelected, onClick, icon: Icon }) => (
    <div
      onClick={onClick}
      className={`relative p-4 rounded-xl cursor-pointer transition-all duration-300 ${
        isSelected
          ? 'bg-blue-500/20 border-2 border-blue-500 shadow-lg shadow-blue-500/10'
          : 'bg-slate-800/30 border-2 border-slate-700/50 hover:border-slate-600'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
          isSelected ? 'border-blue-500 bg-blue-500' : 'border-slate-500'
        }`}>
          {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
        </div>
        <div>
          <p className={`font-medium ${isSelected ? 'text-white' : 'text-slate-300'}`}>
            {option.label}
          </p>
          <p className="text-sm text-slate-500 mt-0.5">{option.desc}</p>
        </div>
      </div>
    </div>
  );

  return (
    <Card className="border-0 shadow-xl bg-gradient-to-br from-slate-900 to-slate-800">
      <CardHeader className="border-b border-slate-700/50 pb-4">
        <CardTitle className="text-white flex items-center gap-2">
          <Settings2 className="w-5 h-5 text-blue-400" />
          Configuration
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-8">
        {}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-slate-300">
            <Users className="w-4 h-4 text-emerald-400" />
            <Label className="text-sm font-medium">Target Audience</Label>
          </div>
          <div className="grid gap-2">
            {audiences.map((option) => (
              <OptionCard
                key={option.value}
                option={option}
                isSelected={config.targetAudience === option.value}
                onClick={() => setConfig({ ...config, targetAudience: option.value })}
              />
            ))}
          </div>
        </div>

        {}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-slate-300">
            <MessageSquare className="w-4 h-4 text-purple-400" />
            <Label className="text-sm font-medium">Documentation Tone</Label>
          </div>
          <div className="grid gap-2">
            {tones.map((option) => (
              <OptionCard
                key={option.value}
                option={option}
                isSelected={config.tone === option.value}
                onClick={() => setConfig({ ...config, tone: option.value })}
              />
            ))}
          </div>
        </div>

        {}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-slate-300">
            <Layers className="w-4 h-4 text-amber-400" />
            <Label className="text-sm font-medium">Project Type</Label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {projectTypes.map((option) => (
              <OptionCard
                key={option.value}
                option={option}
                isSelected={config.projectType === option.value}
                onClick={() => setConfig({ ...config, projectType: option.value })}
              />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}