import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { ChevronLeft, Save, Sparkles, LayoutList } from "lucide-react";
import { Scene } from "@/types";

type Props = {
    script: string;
    scenes: Scene[];
    onConfirm: (newScript: string, newScenes: Scene[]) => void;
    onBack: () => void;
    originalScript?: string;
    aspectRatio?: string;
    projectId?: string;
};

export function ScriptEditor({ script, scenes, onConfirm, onBack }: Props) {
    const [localScript, setLocalScript] = useState(script);
    
    // Simple scene breakdown for display only in this version
    // In a full implementation, this would allow reordering and detailed editing
    
    const handleSave = () => {
        // Here we would potentially regenerate scenes based on script changes
        // For now, we just pass the updated script
        onConfirm(localScript, scenes);
    };

    return (
        <div className="space-y-6">
             <div className="flex items-center gap-4 mb-6">
                <Button variant="ghost" size="icon" onClick={onBack}>
                    <ChevronLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h2 className="text-2xl font-bold text-white">Edit Script</h2>
                    <p className="text-gray-400">Refine your script before generating scenes</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                    <Card className="p-6 bg-white/5 border-white/10">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-white">Full Script</h3>
                            <div className="text-xs text-gray-400">
                                {localScript.split(/\s+/).filter(Boolean).length} words
                            </div>
                        </div>
                        <Textarea 
                            value={localScript}
                            onChange={(e) => setLocalScript(e.target.value)}
                            className="min-h-[400px] bg-black/20 border-white/10 text-lg leading-relaxed resize-none p-6 focus-visible:ring-cyan-500"
                        />
                    </Card>
                </div>

                <div className="space-y-4">
                     <Card className="p-6 bg-white/5 border-white/10 h-full">
                        <div className="flex items-center gap-2 mb-4 text-purple-400">
                            <LayoutList className="h-5 w-5" />
                            <h3 className="font-semibold">Scene Preview</h3>
                        </div>
                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                            {scenes.map((scene, idx) => (
                                <div key={scene.id} className="p-3 rounded-lg bg-black/20 border border-white/5">
                                    <div className="text-xs text-gray-500 mb-1">Scene {idx + 1}</div>
                                    <p className="text-sm text-gray-300 line-clamp-3">{scene.narration}</p>
                                </div>
                            ))}
                        </div>
                        <p className="text-xs text-gray-500 mt-4 text-center">
                            Scenes will be updated based on your final script
                        </p>
                    </Card>
                </div>
            </div>

            <div className="flex justify-end pt-4">
                 <Button 
                    onClick={handleSave}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8 py-6 text-lg gap-2"
                >
                    <Sparkles className="h-5 w-5" />
                    Confirm & Generate Scenes
                </Button>
            </div>
        </div>
    );
}