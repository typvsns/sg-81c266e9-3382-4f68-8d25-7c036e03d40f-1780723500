import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Check, ChevronDown, ChevronUp, Sparkles, FileText, Eye } from "lucide-react";
import type { VideoAnalysisResult, ScriptVersion } from "@/types";

interface HookScriptSelectorProps {
  analysisResult: VideoAnalysisResult;
  onComplete: (selectedHook: string, selectedScript: string) => void;
  onBack: () => void;
}

export function HookScriptSelector({
  analysisResult,
  onComplete,
  onBack,
}: HookScriptSelectorProps) {
  const [selectedHook, setSelectedHook] = useState<string>(analysisResult.hookOptions[0]);
  const [selectedScript, setSelectedScript] = useState<string>(
    analysisResult.scriptOptions[0].id
  );
  const [expandedOriginal, setExpandedOriginal] = useState(false);
  const [expandedScripts, setExpandedScripts] = useState<Record<string, boolean>>({});

  const handleSubmit = () => {
    const selectedScriptContent =
      analysisResult.scriptOptions.find((s) => s.id === selectedScript)?.content || "";
    onComplete(selectedHook, selectedScriptContent);
  };

  const toggleScriptExpand = (scriptId: string) => {
    setExpandedScripts((prev) => ({
      ...prev,
      [scriptId]: !prev[scriptId],
    }));
  };

  const selectedScriptObj = analysisResult.scriptOptions.find(
    (s) => s.id === selectedScript
  );

  // Helper to get script preview (first 200 characters)
  const getScriptPreview = (content: string) => {
    if (content.length <= 200) return content;
    return content.substring(0, 200) + "...";
  };

  return (
    <div className="space-y-8">
      {/* Header Summary */}
      <Card className="bg-white/10 backdrop-blur-md border-white/20">
        <CardHeader>
          <CardTitle className="text-white">Video Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 text-sm">
            <Badge variant="outline" className="bg-white/10 text-white border-white/20">
              Platform: {analysisResult.platform}
            </Badge>
            <Badge variant="outline" className="bg-white/10 text-white border-white/20">
              Dimensions: {analysisResult.aspectRatio}
            </Badge>
            <Badge variant="outline" className="bg-white/10 text-white border-white/20">
              Style: {analysisResult.imageStyle}
            </Badge>
            <Badge variant="outline" className="bg-white/10 text-white border-white/20">
              Type: {analysisResult.videoType}
            </Badge>
            <Badge variant="outline" className="bg-white/10 text-white border-white/20">
              Tone: {analysisResult.videoTone}
            </Badge>
            <Badge variant="outline" className="bg-white/10 text-white border-white/20">
              Duration: {analysisResult.targetDuration}s
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Tabs for Original, Hook, and Script */}
      <Tabs defaultValue="hook" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-white/10 backdrop-blur-md border border-white/20">
          <TabsTrigger
            value="original"
            className="data-[state=active]:bg-cyan-400/20 data-[state=active]:text-white"
          >
            <FileText className="w-4 h-4 mr-2" />
            Original
          </TabsTrigger>
          <TabsTrigger
            value="hook"
            className="data-[state=active]:bg-cyan-400/20 data-[state=active]:text-white"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Hook
          </TabsTrigger>
          <TabsTrigger
            value="script"
            className="data-[state=active]:bg-cyan-400/20 data-[state=active]:text-white"
          >
            <Eye className="w-4 h-4 mr-2" />
            New Script
          </TabsTrigger>
        </TabsList>

        {/* Original Script Tab */}
        <TabsContent value="original" className="mt-6">
          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Original Script</CardTitle>
              <CardDescription className="text-white/70">
                The transcription from your source video
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                <p className="text-white/90 leading-relaxed">
                  {expandedOriginal
                    ? analysisResult.originalScript
                    : `${analysisResult.originalScript.slice(0, 100)}...`}
                </p>
                {analysisResult.originalScript.length > 100 && (
                  <button
                    onClick={() => setExpandedOriginal(!expandedOriginal)}
                    className="mt-3 text-cyan-400 hover:text-cyan-300 text-sm font-medium flex items-center gap-1"
                  >
                    {expandedOriginal ? (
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
            </CardContent>
          </Card>
        </TabsContent>

        {/* Hook Selection Tab */}
        <TabsContent value="hook" className="mt-6">
          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Choose Your Hook</CardTitle>
              <CardDescription className="text-white/70">
                Select the opening hook for your video. Great hooks capture attention in the
                first 3 seconds.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {analysisResult.hookOptions.map((hook, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedHook(hook)}
                    className={`text-left p-4 rounded-lg border-2 transition-all ${
                      selectedHook === hook
                        ? "border-cyan-400 bg-cyan-400/20 ring-2 ring-cyan-400/50"
                        : "border-white/20 bg-white/5 hover:border-white/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-white leading-relaxed flex-1">{hook}</p>
                      {selectedHook === hook && (
                        <div className="flex-shrink-0 w-6 h-6 bg-cyan-400 rounded-full flex items-center justify-center">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Script Selection Tab */}
        <TabsContent value="script" className="mt-6">
          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Choose Your Script</CardTitle>
              <CardDescription className="text-white/70">
                Select the full script for your video. Each version has a different approach.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {analysisResult.scriptOptions.map((script, index) => {
                  const isExpanded = expandedScripts[script.id];
                  const isSelected = selectedScript === script.id;
                  const preview = getScriptPreview(script.content);
                  const isBestScript = index === 0;

                  return (
                    <div
                      key={script.id}
                      className={`rounded-lg border-2 transition-all ${
                        isSelected
                          ? "border-cyan-400 bg-cyan-400/20 ring-2 ring-cyan-400/50"
                          : "border-white/20 bg-white/5"
                      }`}
                    >
                      <button
                        onClick={() => setSelectedScript(script.id)}
                        className="w-full text-left p-4"
                      >
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="text-white font-semibold">
                                Script {index + 1}
                                {isBestScript && (
                                  <span className="ml-2 text-xs bg-gradient-to-r from-purple-500 to-pink-500 px-2 py-1 rounded-full">
                                    ⭐ BEST VIRAL
                                  </span>
                                )}
                              </h4>
                              <div className="flex gap-2 text-xs">
                                <Badge variant="outline" className="bg-white/10 text-white/70 border-white/20">
                                  {script.wordCount} words
                                </Badge>
                                <Badge variant="outline" className="bg-white/10 text-white/70 border-white/20">
                                  ~{script.readTime}s
                                </Badge>
                              </div>
                            </div>
                            {(script as any).approach && (
                              <p className="text-cyan-300 text-sm mb-3 italic">
                                {(script as any).approach}
                              </p>
                            )}
                            <p className="text-white/90 leading-relaxed whitespace-pre-wrap">
                              {isExpanded ? script.content : preview}
                            </p>
                          </div>
                          {isSelected && (
                            <div className="flex-shrink-0 w-6 h-6 bg-cyan-400 rounded-full flex items-center justify-center">
                              <Check className="w-4 h-4 text-white" />
                            </div>
                          )}
                        </div>
                      </button>
                      {script.content.length > 200 && (
                        <button
                          onClick={() => toggleScriptExpand(script.id)}
                          className="px-4 pb-4 text-cyan-400 hover:text-cyan-300 text-sm font-medium flex items-center gap-1"
                        >
                          {isExpanded ? (
                            <>
                              Show less <ChevronUp className="w-4 h-4" />
                            </>
                          ) : (
                            <>
                              Read full script <ChevronDown className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Action Buttons */}
      <div className="flex justify-between items-center">
        <Button
          variant="outline"
          onClick={onBack}
          className="bg-white/10 border-white/20 text-white hover:bg-white/20"
        >
          Back to Configuration
        </Button>
        <div className="text-right">
          <p className="text-sm text-white/70 mb-2">
            Selected: Hook {analysisResult.hookOptions.indexOf(selectedHook) + 1} + Script{" "}
            {selectedScriptObj?.id.replace("opt", "")}
          </p>
          <Button
            onClick={handleSubmit}
            className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white font-semibold"
            size="lg"
          >
            Generate Script & Scenes
          </Button>
        </div>
      </div>
    </div>
  );
}