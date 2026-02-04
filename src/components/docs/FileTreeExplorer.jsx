import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronDown, Folder, FileCode, Search } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const buildTree = (files) => {
    const root = { name: 'root', type: 'folder', children: {}, path: '' };

    Object.keys(files).forEach(path => {
        const parts = path.split('/');
        let current = root;
        let currentPath = '';

        parts.forEach((part, index) => {
            currentPath = currentPath ? `${currentPath}/${part}` : part;
            const isFile = index === parts.length - 1;

            if (!current.children[part]) {
                current.children[part] = {
                    name: part,
                    type: isFile ? 'file' : 'folder',
                    children: isFile ? null : {},
                    path: currentPath
                };
            }
            current = current.children[part];
        });
    });

    return root;
};

const TreeNode = ({ node, level = 0, onFileSelect, selectedFile, searchTerm }) => {
    const [isOpen, setIsOpen] = useState(level === 0);
    const isFile = node.type === 'file';
    const hasChildren = node.children && Object.keys(node.children).length > 0;


    const matchesSearch = searchTerm ? node.name.toLowerCase().includes(searchTerm.toLowerCase()) : true;
    const childMatches = !isFile && Object.values(node.children).some(child =>
        child.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (child.type === 'folder' && hasMatchingChild(child, searchTerm))
    );

    function hasMatchingChild(folder, term) {
        return Object.values(folder.children).some(child =>
            child.name.toLowerCase().includes(term.toLowerCase()) ||
            (child.type === 'folder' && hasMatchingChild(child, term))
        );
    }

    if (searchTerm && !matchesSearch && !childMatches) return null;

    return (
        <div className="select-none">
            <motion.div
                initial={false}
                onClick={() => isFile ? onFileSelect(node.path) : setIsOpen(!isOpen)}
                className={cn(
                    "flex items-center py-1 px-2 rounded-lg cursor-pointer transition-colors group",
                    selectedFile === node.path ? "bg-blue-500/20 text-blue-400" : "hover:bg-slate-800/50 text-slate-300",
                    level === 0 && "font-semibold"
                )}
                style={{ paddingLeft: `${level * 16 + 8}px` }}
            >
                <span className="mr-2">
                    {isFile ? (
                        <FileCode className="w-4 h-4 opacity-70" />
                    ) : (
                        isOpen ? <ChevronDown className="w-4 h-4 opacity-70" /> : <ChevronRight className="w-4 h-4 opacity-70" />
                    )}
                </span>
                {!isFile && (
                    <Folder className={cn("w-4 h-4 mr-2", isOpen ? "text-blue-400/70" : "text-slate-400/70")} />
                )}
                <span className="text-sm truncate">{node.name}</span>
            </motion.div>

            <AnimatePresence>
                {isOpen && hasChildren && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        {Object.values(node.children)
                            .sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === 'folder' ? -1 : 1))
                            .map((child, idx) => (
                                <TreeNode
                                    key={idx}
                                    node={child}
                                    level={level + 1}
                                    onFileSelect={onFileSelect}
                                    selectedFile={selectedFile}
                                    searchTerm={searchTerm}
                                />
                            ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default function FileTreeExplorer({ files, onFileSelect, selectedFile }) {
    const [searchTerm, setSearchTerm] = useState('');
    const tree = React.useMemo(() => buildTree(files), [files]);

    return (
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-full max-h-[600px]">
            <div className="p-4 border-b border-slate-800 bg-slate-800/20">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <Input
                        placeholder="Search files..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9 bg-slate-950 border-slate-700 text-sm h-9"
                    />
                </div>
            </div>

            <div className="p-2 overflow-y-auto flex-1 custom-scrollbar">
                {Object.values(tree.children).map((child, idx) => (
                    <TreeNode
                        key={idx}
                        node={child}
                        onFileSelect={onFileSelect}
                        selectedFile={selectedFile}
                        searchTerm={searchTerm}
                    />
                ))}
            </div>
        </div>
    );
}
