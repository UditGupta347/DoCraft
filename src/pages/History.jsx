import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Clock, Github, FileArchive, ArrowRight,
  Folder, CheckCircle2, AlertCircle, Loader2,
  Plus
} from 'lucide-react';
import { format } from 'date-fns';

export default function History() {

  const { data: projects, isLoading } = useQuery({
    queryKey: ['documentation-projects'],
    queryFn: async () => {

      return [];
    }
  });

  const statusColors = {
    pending: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
    analyzing: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    generating: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    completed: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    error: 'bg-red-500/20 text-red-400 border-red-500/30'
  };

  const statusIcons = {
    pending: Clock,
    analyzing: Loader2,
    generating: Loader2,
    completed: CheckCircle2,
    error: AlertCircle
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 py-12 px-6">
      <div className="max-w-5xl mx-auto">
        {}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Documentation History</h1>
            <p className="text-slate-400">View all your previously generated documentation</p>
          </div>
          <Link to={createPageUrl('Home')}>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </Button>
          </Link>
        </div>

        {}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
          </div>
        ) : projects?.length === 0 ? (
          <Card className="border-0 shadow-xl bg-gradient-to-br from-slate-900 to-slate-800">
            <CardContent className="py-16 text-center">
              <Folder className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Projects Yet</h3>
              <p className="text-slate-400 mb-6">Generate your first documentation to get started</p>
              <Link to={createPageUrl('Home')}>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Generate Documentation
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {projects?.map((project, index) => {
              const StatusIcon = statusIcons[project.status] || Clock;

              return (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="border-0 shadow-lg bg-gradient-to-br from-slate-900 to-slate-800 hover:shadow-xl transition-all duration-300 group">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-xl bg-slate-800/80 flex items-center justify-center">
                            {project.source_type === 'github_url' ? (
                              <Github className="w-6 h-6 text-slate-400" />
                            ) : (
                              <FileArchive className="w-6 h-6 text-slate-400" />
                            )}
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-white mb-1">
                              {project.name}
                            </h3>
                            {project.source_url && (
                              <p className="text-sm text-slate-500 mb-2 truncate max-w-md">
                                {project.source_url}
                              </p>
                            )}
                            <div className="flex items-center gap-3 text-sm">
                              <Badge
                                variant="outline"
                                className={statusColors[project.status]}
                              >
                                <StatusIcon className={`w-3 h-3 mr-1 ${['analyzing', 'generating'].includes(project.status) ? 'animate-spin' : ''
                                  }`} />
                                {project.status}
                              </Badge>
                              <span className="text-slate-500 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {format(new Date(project.created_date), 'MMM d, yyyy')}
                              </span>
                            </div>
                          </div>
                        </div>

                        {project.status === 'completed' && (
                          <Button
                            variant="ghost"
                            className="text-slate-400 hover:text-white hover:bg-slate-800 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            View Docs
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}