import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Github, Key, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function GitHubPanel({ onConnect, isConnected, connectionData }) {
    const [token, setToken] = useState('');
    const [repo, setRepo] = useState('');
    const [isConnecting, setIsConnecting] = useState(false);
    const [error, setError] = useState(null);

    const handleConnect = async () => {
        if (!token || !repo) {
            setError('Please provide both a token and repository (owner/repo).');
            return;
        }

        setIsConnecting(true);
        setError(null);

        try {

            const [owner, name] = repo.split('/');
            if (!owner || !name) throw new Error('Format must be owner/repository');


            const response = await fetch('https://api.github.com/user', {
                headers: { Authorization: `token ${token}` }
            });

            if (!response.ok) throw new Error('Invalid GitHub token. Please verify your token.');


            const scopes = response.headers.get('x-oauth-scopes') || '';
            const scopeList = scopes.split(',').map(s => s.trim());

            if (!scopeList.includes('repo')) {
                throw new Error("Token lacks 'repo' scope. Please create a new token with 'repo' permissions.");
            }

            onConnect({ token, owner, name });
        } catch (err) {
            setError(err.message);
        } finally {
            setIsConnecting(false);
        }
    };

    return (
        <Card className="bg-slate-900/50 border-slate-800 shadow-xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-slate-900 to-slate-800 border-b border-slate-800">
                <div className="flex items-center gap-2 mb-1">
                    <Github className="w-5 h-5 text-white" />
                    <CardTitle className="text-white text-lg font-bold">GitHub Integration</CardTitle>
                </div>
                <CardDescription className="text-slate-400">
                    Sync documentation directly to your repository.
                </CardDescription>
            </CardHeader>

            <CardContent className="p-6 space-y-4">
                {isConnected ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex items-center gap-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                    >
                        <CheckCircle className="w-6 h-6 shrink-0" />
                        <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm">Connected to Repository</p>
                            <p className="text-xs opacity-80 truncate">{connectionData.owner}/{connectionData.name}</p>
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onConnect(null)}
                            className="hover:bg-emerald-500/20 text-emerald-400"
                        >
                            Disconnect
                        </Button>
                    </motion.div>
                ) : (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                <Key className="w-3 h-3" />
                                Personal Access Token
                            </label>
                            <Input
                                type="password"
                                placeholder="ghp_xxxxxxxxxxxx"
                                value={token}
                                onChange={(e) => setToken(e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-600 focus:ring-blue-500"
                            />
                            <p className="text-[10px] text-slate-500">
                                Requires 'repo' scope. <a href="https://github.com/settings/tokens" target="_blank" rel="noopener" className="text-blue-400 hover:underline">Create one</a>
                            </p>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                <Github className="w-3 h-3" />
                                Repository
                            </label>
                            <Input
                                placeholder="owner/repo"
                                value={repo}
                                onChange={(e) => setRepo(e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-600 focus:ring-blue-500"
                            />
                        </div>

                        {error && (
                            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                                <AlertCircle className="w-4 h-4" />
                                {error}
                            </div>
                        )}

                        <Button
                            onClick={handleConnect}
                            disabled={isConnecting}
                            className="w-full bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20"
                        >
                            {isConnecting ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Verifying...
                                </>
                            ) : (
                                'Connect GitHub'
                            )}
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
