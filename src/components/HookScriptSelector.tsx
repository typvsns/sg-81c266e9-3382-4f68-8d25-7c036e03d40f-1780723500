import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Check, ChevronLeft, RefreshCw } from "lucide-react";
import type { VideoAnalysisResult } from "@/types";

type Props = {
    analysisResult: VideoAnalysisResult;
    onComplete: (selectedHook: string, selectedScript: string) => void;
    onBack: () => void;
};

export function HookScriptSelector({ analysisResult, onComplete, onBack }: Props) {
    const [selectedHookIndex, setSelectedHookIndex] = useState<number>(0);
    const [selectedScriptId, setSelectedScriptId] = useState<string>(
        analysisResult.scriptOptions?.[0]?.id || ""
    );

    const handleConfirm = () => {
        const hook = analysisResult.hookOptions[selectedHookIndex];
        const scriptOption = analysisResult.scriptOptions.find(s => s.id === selectedScriptId);
        const script = scriptOption?.content || "";
        
        onComplete(hook, script);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4 mb-6">
                <Button variant="ghost" size="icon" onClick={onBack}>
                    <ChevronLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h2 className="text-2xl font-bold text-white">Select Hook & Script</h2>
                    <p className="text-gray-400">Choose the best hook and script style for your video</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Hooks Selection */}
                <Card className="p-6 bg-white/5 border-white/10 backdrop-blur-sm">
                    <h3 className="text-lg font-semibold text-white mb-4">1. Choose a Hook</h3>
                    <ScrollArea className="h-[400px] pr-4">
                        <div className="space-y-3">
                            {analysisResult.hookOptions.map((hook, idx) => (
                                <div
                                    key={idx}
                                    onClick={() => setSelectedHookIndex(idx)}
                                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                                        selectedHookIndex === idx
                                            ? "bg-cyan-500/20 border-cyan-500/50"
                                            : "bg-black/20 border-white/5 hover:bg-white/5"
                                    }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className={`mt-1 flex-shrink-0 w-5 h-5 rounded-full border flex items-center justify-center ${
                                            selectedHookIndex === idx
                                                ? "border-cyan-400 bg-cyan-400 text-black"
                                                : "border-white/30"
                                        }`}>
                                            {selectedHookIndex === idx && <Check className="h-3 w-3" />}
                                        </div>
                                        <p className="text-sm text-gray-200 leading-relaxed">{hook}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </ScrollArea>
                </Card>

                {/* Script Selection */}
                <Card className="p-6 bg-white/5 border-white/10 backdrop-blur-sm">
                    <h3 className="text-lg font-semibold text-white mb-4">2. Choose a Script Body</h3>
                    <ScrollArea className="h-[400px] pr-4">
                        <div className="space-y-3">
                            {analysisResult.scriptOptions.map((script) => (
                                <div
                                    key={script.id}
                                    onClick={() => setSelectedScriptId(script.id)}
                                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                                        selectedScriptId === script.id
                                            ? "bg-purple-500/20 border-purple-500/50"
                                            : "bg-black/20 border-white/5 hover:bg-white/5"
                                    }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className={`mt-1 flex-shrink-0 w-5 h-5 rounded-full border flex items-center justify-center ${
                                            selectedScriptId === script.id
                                                ? "border-purple-400 bg-purple-400 text-black"
                                                : "border-white/30"
                                        }`}>
                                            {selectedScriptId === script.id && <Check className="h-3 w-3" />}
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-medium text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded">
                                                    {script.approach}
                                                </span>
                                                <span className="text-xs text-gray-500">
                                                    {script.wordCount} words
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-200 leading-relaxed line-clamp-4">
                                                {script.content}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </ScrollArea>
                </Card>
            </div>

            <div className="flex justify-end pt-4">
                <Button 
                    onClick={handleConfirm}
                    className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white px-8 py-6 text-lg"
                >
                    Continue to Editor
                </Button>
            </div>
        </div>
    );
}