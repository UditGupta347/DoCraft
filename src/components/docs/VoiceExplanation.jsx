import React, { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import {
    Volume2, Play, Pause,
    RotateCcw, Radio
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function VoiceExplanation({ text }) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [progress, setProgress] = useState(0);
    const synth = window.speechSynthesis;
    const utteranceRef = useRef(null);

    useEffect(() => {
        return () => {
            synth.cancel();
        };
    }, []);

    const handlePlay = () => {
        if (isPaused) {
            synth.resume();
            setIsPlaying(true);
            setIsPaused(false);
            return;
        }

        if (utteranceRef.current) {
            synth.cancel();
        }

        const utterance = new SpeechSynthesisUtterance(text);


        const voices = synth.getVoices();
        const preferredVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Premium'));
        if (preferredVoice) utterance.voice = preferredVoice;

        utterance.rate = 1.0;
        utterance.pitch = 1.0;

        utterance.onstart = () => setIsPlaying(true);
        utterance.onend = () => {
            setIsPlaying(false);
            setIsPaused(false);
            setProgress(0);
        };
        utterance.onerror = () => {
            setIsPlaying(false);
            setIsPaused(false);
        };

        utteranceRef.current = utterance;
        synth.speak(utterance);
    };

    const handlePause = () => {
        synth.pause();
        setIsPlaying(false);
        setIsPaused(true);
    };

    const handleStop = () => {
        synth.cancel();
        setIsPlaying(false);
        setIsPaused(false);
        setProgress(0);
    };

    if (!text) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-blue-600/10 to-indigo-600/10 border border-blue-500/20 rounded-2xl p-6"
        >
            <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="relative">
                    <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/40 relative z-10">
                        {isPlaying ? (
                            <motion.div
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                            >
                                <Radio className="w-8 h-8 text-white" />
                            </motion.div>
                        ) : (
                            <Volume2 className="w-8 h-8 text-white" />
                        )}
                    </div>
                    {isPlaying && (
                        <motion.div
                            layoutId="ripple"
                            initial={{ scale: 0.8, opacity: 0.5 }}
                            animate={{ scale: 2, opacity: 0 }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="absolute inset-0 bg-blue-500 rounded-full"
                        />
                    )}
                </div>

                <div className="flex-1 text-center md:text-left">
                    <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
                        <Volume2 className="w-4 h-4 text-blue-400" />
                        <span className="text-blue-400 text-xs font-bold uppercase tracking-wider">Audio Guide</span>
                    </div>
                    <h3 className="text-white font-semibold text-lg mb-2">Explain this project to me</h3>
                    <p className="text-slate-400 text-sm max-w-md line-clamp-2">
                        Click play for a high-level walkthrough of the project's architecture, stack, and core purpose.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    {!isPlaying ? (
                        <Button
                            onClick={handlePlay}
                            className="h-12 w-12 rounded-full bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20"
                        >
                            <Play className="w-5 h-5 ml-1" />
                        </Button>
                    ) : (
                        <Button
                            onClick={handlePause}
                            variant="outline"
                            className="h-12 w-12 rounded-full border-blue-500/30 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20"
                        >
                            <Pause className="w-5 h-5" />
                        </Button>
                    )}

                    <Button
                        onClick={handleStop}
                        variant="ghost"
                        className="h-12 w-12 rounded-full text-slate-500 hover:text-white hover:bg-slate-800"
                    >
                        <RotateCcw className="w-5 h-5" />
                    </Button>
                </div>
            </div>

            {isPlaying && (
                <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="mt-4 overflow-hidden"
                >
                    <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800 italic text-slate-300 text-sm leading-relaxed">
                        "{text}"
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
}
