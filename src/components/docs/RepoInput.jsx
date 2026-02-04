import React, { useState, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Github, Upload, Link, FileArchive, CheckCircle2, Loader2, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import JSZip from 'jszip';
import { fetchGithubRepoContent, parseGithubUrl } from '@/api/githubService';
import { toast } from 'sonner';


export default function RepoInput({ onRepoSubmit, isLoading }) {
  const [githubUrl, setGithubUrl] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('upload');
  const fileInputRef = useRef(null);
  const [fileContent, setFileContent] = useState('');
  const [rawFiles, setRawFiles] = useState({});

  const validateGithubUrl = (url) => {
    const githubPattern = /^https?:\/\/(www\.)?github\.com\/[\w-]+\/[\w.-]+\/?$/;
    return githubPattern.test(url);
  };

  const processZipData = async (data) => {
    try {
      const zip = new JSZip();
      const loadedZip = await zip.loadAsync(data);

      const filePaths = [];
      const importantFiles = [];
      const otherFiles = [];
      const rawFilesMap = {};

      const extensionsCount = {};

      loadedZip.forEach((relativePath, zipEntry) => {
        if (!zipEntry.dir) {
          filePaths.push(relativePath);

          const ext = relativePath.split('.').pop().toLowerCase();
          extensionsCount[ext] = (extensionsCount[ext] || 0) + 1;


          const isExcluded = /node_modules|dist|build|\.git|vendor|package-lock\.json|yarn\.lock|\.(png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot|pdf|zip|tar|gz|mp4|mov)$/i.test(relativePath);

          if (!isExcluded) {
            const isImportant = /package\.json$|README\.md$|index\.html$|^src\/(main|App|index)\.(js|jsx|ts|tsx)$|^server\.(js|ts)$|config\.(js|json|ts)$|\.env\.example$/i.test(relativePath);

            if (isImportant) {
              importantFiles.push({ path: relativePath, entry: zipEntry });
            } else {
              otherFiles.push({ path: relativePath, entry: zipEntry });
            }
          }
        }
      });

      const extSummary = Object.entries(extensionsCount)
        .map(([ext, count]) => `.${ext}: ${count} files`)
        .join(', ');

      let combinedContent = `PROJECT FILE SUMMARY:\n- Total Files: ${filePaths.length}\n- Extensions Found: ${extSummary}\n\nPROJECT FILE TREE:\n${filePaths.join('\n')}\n\n`;
      let currentLength = combinedContent.length;
      const MAX_LENGTH = 300000;

      const processFile = async (path, entry) => {
        try {
          const content = await entry.async("string");
          rawFilesMap[path] = content;

          const formatted = `\n\n--- FILE: ${path} ---\n\n${content}`;
          if (currentLength + formatted.length < MAX_LENGTH) {
            combinedContent += formatted;
            currentLength += formatted.length;
            return true;
          }
        } catch (fileErr) {
          console.warn(`[ZIP] Could not read file ${path}:`, fileErr);
        }
        return false;
      };

      for (const file of importantFiles) {
        await processFile(file.path, file.entry);
      }

      for (const file of otherFiles) {
        await processFile(file.path, file.entry);
      }

      if (currentLength >= MAX_LENGTH) {
        combinedContent += "\n\n... (context limit reached, some files omitted from primary analysis but available for individual exploration)";
      }

      return {
        content: combinedContent,
        rawFiles: rawFilesMap,
        fileCount: filePaths.length
      };
    } catch (err) {
      console.error("Error processing zip data:", err);
      throw err;
    }
  };

  const handleGithubSubmit = async () => {
    if (!validateGithubUrl(githubUrl)) return;

    const parsed = parseGithubUrl(githubUrl);
    if (!parsed) {
      toast.error("Invalid GitHub URL format");
      return;
    }

    setIsUploading(true);
    try {
      toast.info(`Fetching repository content for ${parsed.owner}/${parsed.repo}...`);
      const processed = await fetchGithubRepoContent({
        owner: parsed.owner,
        repo: parsed.repo
      });

      onRepoSubmit({
        type: 'github_url',
        url: githubUrl,
        name: parsed.repo,
        content: processed.content,
        rawFiles: processed.rawFiles
      });

      toast.success(`Successfully fetched ${processed.fileCount} files!`);
    } catch (error) {
      console.error("GitHub fetch failed:", error);
      toast.error("Failed to fetch repository content. Please check the URL and try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.zip')) {
      alert("Please upload a .zip file");
      return;
    }

    setIsUploading(true);

    try {
      const processed = await processZipData(file);

      setFileContent(processed.content);
      setRawFiles(processed.rawFiles);
      setUploadedFile({ name: file.name, size: file.size });
    } catch (err) {
      console.error("Error reading zip file:", err);
      alert(`Failed to read ZIP file: ${err.message}. Please ensure it's a valid ZIP and not corrupted.`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleZipSubmit = async () => {
    if (!fileContent && Object.keys(rawFiles).length === 0) return;

    try {
      if (onRepoSubmit) {
        onRepoSubmit({
          type: 'zip_content',
          name: uploadedFile.name,
          content: fileContent,
          rawFiles: rawFiles
        });
      }
    } catch (e) {
      console.error(e);
      alert("Analysis failed during submission. Your project might be too large for the current AI context.");
    }
  };

  return (
    <Card className="border-0 shadow-2xl bg-gradient-to-br from-slate-900 to-slate-800 overflow-hidden">
      <CardContent className="p-0">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="bg-slate-800/50 border-b border-slate-700/50 px-6 pt-6">
            <TabsList className="bg-slate-700/30 border border-slate-600/30 p-1 h-auto">
              <TabsTrigger
                value="upload"
                className="data-[state=active]:bg-blue-600 data-[state=active]:text-white px-6 py-3 text-slate-300"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload ZIP
              </TabsTrigger>
              <TabsTrigger
                value="github"
                className="data-[state=active]:bg-blue-600 data-[state=active]:text-white px-6 py-3 text-slate-300"
              >
                <Github className="w-4 h-4 mr-2" />
                GitHub URL
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="p-6">
            <TabsContent value="github" className="mt-0 space-y-4">
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  <Link className="w-5 h-5" />
                </div>
                <Input
                  placeholder="https://github.com/username/repository"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  className="pl-12 h-14 bg-slate-800/50 border-slate-600/50 text-white placeholder:text-slate-500 text-lg focus:border-blue-500 focus:ring-blue-500/20"
                />
              </div>

              <AnimatePresence>
                {githubUrl && validateGithubUrl(githubUrl) && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex items-center gap-2 text-emerald-400 text-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Valid GitHub repository URL
                  </motion.div>
                )}
              </AnimatePresence>

              <Button
                onClick={handleGithubSubmit}
                disabled={!validateGithubUrl(githubUrl) || isLoading}
                className="w-full h-14 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-lg font-medium shadow-lg shadow-blue-500/25 transition-all duration-300"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Analyzing Repository...
                  </>
                ) : (
                  <>
                    <Github className="w-5 h-5 mr-2" />
                    Generate Documentation
                  </>
                )}
              </Button>
            </TabsContent>

            <TabsContent value="upload" className="mt-0 space-y-4">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-600/50 rounded-xl p-8 text-center cursor-pointer hover:border-blue-500/50 hover:bg-slate-800/30 transition-all duration-300 group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".zip"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                {isUploading ? (
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
                    <p className="text-slate-300">Processing ZIP...</p>
                  </div>
                ) : uploadedFile ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-16 h-16 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                      <FileArchive className="w-8 h-8 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-white font-medium">{uploadedFile.name}</p>
                      <p className="text-emerald-400 text-sm mt-1">Ready to analyze</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-16 h-16 rounded-xl bg-slate-700/50 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                      <Upload className="w-8 h-8 text-slate-400 group-hover:text-blue-400 transition-colors" />
                    </div>
                    <div>
                      <p className="text-slate-300">Drop your ZIP file here or click to browse</p>
                      <p className="text-slate-500 text-sm mt-1">Supports .zip files containing code</p>
                    </div>
                  </div>
                )}
              </div>

              <Button
                onClick={handleZipSubmit}
                disabled={!uploadedFile || isLoading}
                className="w-full h-14 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-lg font-medium shadow-lg shadow-blue-500/25 transition-all duration-300"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Generating Documentation...
                  </>
                ) : (
                  <>
                    <FileText className="w-5 h-5 mr-2" />
                    Generate Documentation
                  </>
                )}
              </Button>
            </TabsContent>
          </div>
        </Tabs>
      </CardContent>
    </Card>
  );
}