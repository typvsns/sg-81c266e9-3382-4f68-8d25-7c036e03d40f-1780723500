import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronDown, ChevronUp, Check } from "lucide-react";
import type { ScriptOption, HookScriptSelection, Platform, AspectRatio, ImageStyle, VideoType, VideoTone } from "@/types";

interface HookScriptSelectorProps {
  platform: Platform;
  aspectRatio: AspectRatio;
  imageStyle: ImageStyle;
  videoType: VideoType;
  videoTone: VideoTone;
  targetDuration: number;
  originalScript: string;
  hookOptions: string[];
  scriptOptions: ScriptOption[];
  onConfirm: (selection: HookScriptSelection) => void;
  onBack: () => void;
}

export function HookScriptSelector({
  platform,
  aspectRatio,
  imageStyle,
  videoType,
  videoTone,
  targetDuration,
  originalScript,
  hookOptions,
  scriptOptions,
  onConfirm,
  onBack,
}: HookScriptSelectorProps) {
  const [selectedHook, setSelectedHook] = useState<string | null>(null);
  const [selectedScript, setSelectedScript] = useState<string | null>(null);
  const [expandedScript, setExpandedScript] = useState<string | null>(null);
  const [showFullOriginal, setShowFullOriginal] = useState(false);

  const handleConfirm = () => {
    if (!selectedHook || !selectedScript) return;
    onConfirm({ hook: selectedHook, script: selectedScript });
  };

  const formatPlatform = (p: Platform) => {
    switch (p) {
      case "youtube": return "YouTube";
      case "youtube-shorts": return "YouTube Shorts";
      case "instagram": return "Instagram";
      case "tiktok": return "TikTok";
      default: return p;
    }
  };

  const formatAspectRatio = (ar: AspectRatio) => {
    switch (ar) {
      case "9:16": return "Vertical";
      case "16:9": return "Horizontal";
      case "1:1": return "Square";
      default: return ar;
    }
  };

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  };

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
        <div className="flex flex-wrap gap-4 text-sm text-white">
          <div className="flex items-center gap-2">
            <span className="text-white/60">Platform:</span>
            <span className="font-semibold text-cyan-400">{formatPlatform(platform)}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white/60">Dimensions:</span>
            <span className="font-semibold text-cyan-400">{formatAspectRatio(aspectRatio)}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white/60">Style:</span>
            <span className="font-semibold text-cyan-400 capitalize">{imageStyle.replace("-", " ")}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white/60">Type:</span>
            <span className="font-semibold text-cyan-400 capitalize">{videoType.replace("-", " ")}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white/60">Tone:</span>
            <span className="font-semibold text-cyan-400 capitalize">{videoTone}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white/60">Duration:</span>
            <span className="font-semibold text-cyan-400">{formatDuration(targetDuration)}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="hook" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-white/10 border border-white/20">
          <TabsTrigger value="original" className="data-[state=active]:bg-cyan-400/20 data-[state=active]:text-cyan-400">
            Original
          </TabsTrigger>
          <TabsTrigger value="hook" className="data-[state=active]:bg-cyan-400/20 data-[state=active]:text-cyan-400">
            Hook
          </TabsTrigger>
          <TabsTrigger value="script" className="data-[state=active]:bg-cyan-400/20 data-[state=active]:text-cyan-400">
            New Script
          </TabsTrigger>
        </TabsList>

        {/* Original Script Tab */}
        <TabsContent value="original">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h3 className="text-xl font-semibold text-white mb-4">Original Script</h3>
            <div className="bg-white/5 rounded-lg p-4 border border-white/10">
              <p className="text-white/90 whitespace-pre-wrap">
                {showFullOriginal ? originalScript : `${originalScript.slice(0, 100)}...`}
              </p>
              {originalScript.length > 100 && (
                <button
                  onClick={() => setShowFullOriginal(!showFullOriginal)}
                  className="mt-3 text-cyan-400 hover:text-cyan-300 text-sm font-medium flex items-center gap-1"
                >
                  {showFullOriginal ? (
                    <>
                      Show less <ChevronUp className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      View full script <ChevronDown className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Hook Selection Tab */}
        <TabsContent value="hook">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h3 className="text-xl font-semibold text-white mb-2">Choose Your Hook</h3>
            <p className="text-white/70 text-sm mb-6">
              Select the opening hook for your video. Great hooks capture attention in the first 3 seconds.
            </p>
            <div className="space-y-3">
              {hookOptions.map((hook, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedHook(hook)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    selectedHook === hook
                      ? "border-cyan-400 bg-cyan-400/20"
                      : "border-white/20 bg-white/5 hover:border-white/40"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      selectedHook === hook
                        ? "border-cyan-400 bg-cyan-400"
                        : "border-white/40"
                    }`}>
                      {selectedHook === hook && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <p className="text-white flex-1">{hook}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Script Selection Tab */}
        <TabsContent value="script">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h3 className="text-xl font-semibold text-white mb-2">Choose Your Script</h3>
            <p className="text-white/70 text-sm mb-6">
              Select the full script for your video. Each version has a different approach.
            </p>
            <div className="space-y-3">
              {scriptOptions.map((option) => {
                const isExpanded = expandedScript === option.id;
                const isSelected = selectedScript === option.content;
                
                return (
                  <Card
                    key={option.id}
                    className={`border-2 transition-all cursor-pointer ${
                      isSelected
                        ? "border-cyan-400 bg-cyan-400/10"
                        : "border-white/20 bg-white/5 hover:border-white/40"
                    }`}
                    onClick={() => setSelectedScript(option.content)}
                  >
                    <div className="p-4">
                      <div className="flex items-start gap-3">
                        <div className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                          isSelected
                            ? "border-cyan-400 bg-cyan-400"
                            : "border-white/40"
                        }`}>
                          {isSelected && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-4 mb-2">
                            <span className="text-white/60 text-xs">
                              {option.wordCount} words
                            </span>
                            <span className="text-white/60 text-xs">
                              ~{option.readTime}s read time
                            </span>
                          </div>
                          <p className="text-white whitespace-pre-wrap">
                            {isExpanded ? option.content : `${option.content.slice(0, 150)}...`}
                          </p>
                          {option.content.length > 150 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setExpandedScript(isExpanded ? null : option.id);
                              }}
                              className="mt-2 text-cyan-400 hover:text-cyan-300 text-sm font-medium flex items-center gap-1"
                            >
                              {isExpanded ? (
                                <>
                                  Show less <ChevronUp className="w-4 h-4" />
                                </>
                              ) : (
                                <>
                                  Read more <ChevronDown className="w-4 h-4" />
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Button
          onClick={onBack}
          variant="outline"
          className="flex-1 border-white/20 bg-white/5 text-white hover:bg-white/10"
        >
          Back
        </Button>
        <Button
          onClick={handleConfirm}
          disabled={!selectedHook || !selectedScript}
          className="flex-1 bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Generate Script & Scenes
        </Button>
      </div>
    </div>
  );
}