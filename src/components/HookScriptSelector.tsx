import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ChevronDown, ChevronUp, Clock, FileText } from "lucide-react";
import type { Hook, ScriptVersion } from "@/types";

interface HookScriptSelectorProps {
  originalScript: string;
  hooks: Hook[];
  scripts: ScriptVersion[];
  selectedHook: string | null;
  selectedScript: string | null;
  onHookSelect: (hookId: string) => void;
  onScriptSelect: (scriptId: string) => void;
  onGenerate: () => void;
  videoConfig: {
    platform: string;
    dimensions: string;
    style: string;
    type: string;
    tone: string;
    duration: number;
  };
}

export function HookScriptSelector({
  originalScript,
  hooks,
  scripts,
  selectedHook,
  selectedScript,
  onHookSelect,
  onScriptSelect,
  onGenerate,
  videoConfig,
}: HookScriptSelectorProps) {
  const [showFullOriginal, setShowFullOriginal] = useState(false);
  const [expandedScripts, setExpandedScripts] = useState<Set<string>>(new Set());

  const toggleScriptExpansion = (scriptId: string) => {
    const newExpanded = new Set(expandedScripts);
    if (newExpanded.has(scriptId)) {
      newExpanded.delete(scriptId);
    } else {
      newExpanded.add(scriptId);
    }
    setExpandedScripts(newExpanded);
  };

  const calculateReadTime = (text: string): string => {
    const wordsPerMinute = 150;
    const words = text.trim().split(/\s+/).length;
    const minutes = words / wordsPerMinute;
    if (minutes < 1) {
      return `${Math.ceil(minutes * 60)}s`;
    }
    return `${Math.ceil(minutes)}m`;
  };

  const getWordCount = (text: string): number => {
    return text.trim().split(/\s+/).length;
  };

  const truncateText = (text: string, maxChars: number): string => {
    if (text.length <= maxChars) return text;
    return text.slice(0, maxChars) + "...";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-blue-950 to-purple-900">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header with Summary */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-4">Choose Your Hook & Script</h1>
          <div className="flex flex-wrap gap-2 text-sm text-gray-300">
            <span className="bg-white/10 px-3 py-1 rounded-full">Platform: {videoConfig.platform}</span>
            <span className="bg-white/10 px-3 py-1 rounded-full">Dimensions: {videoConfig.dimensions}</span>
            <span className="bg-white/10 px-3 py-1 rounded-full">Style: {videoConfig.style}</span>
            <span className="bg-white/10 px-3 py-1 rounded-full">Type: {videoConfig.type}</span>
            <span className="bg-white/10 px-3 py-1 rounded-full">Tone: {videoConfig.tone}</span>
            <span className="bg-white/10 px-3 py-1 rounded-full">Duration: {videoConfig.duration}s</span>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="hook" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-white/10">
            <TabsTrigger value="original">Original</TabsTrigger>
            <TabsTrigger value="hook">Hook</TabsTrigger>
            <TabsTrigger value="script">New Script</TabsTrigger>
          </TabsList>

          {/* Original Script Tab */}
          <TabsContent value="original" className="space-y-4">
            <Card className="bg-white/5 border-white/10">
              <CardHeader>
                <CardTitle className="text-white">Original Script</CardTitle>
                <CardDescription className="text-gray-300">
                  The transcription from your source video
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-black/20 rounded-lg p-4 text-white">
                  {showFullOriginal ? (
                    <div className="whitespace-pre-wrap max-h-96 overflow-y-auto">
                      {originalScript}
                    </div>
                  ) : (
                    <div>
                      {truncateText(originalScript, 100)}
                    </div>
                  )}
                  <Button
                    variant="link"
                    className="text-cyan-400 hover:text-cyan-300 mt-2 p-0"
                    onClick={() => setShowFullOriginal(!showFullOriginal)}
                  >
                    {showFullOriginal ? (
                      <>
                        <ChevronUp className="w-4 h-4 mr-1" />
                        Show less
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4 mr-1" />
                        View full script
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Hook Selection Tab */}
          <TabsContent value="hook" className="space-y-4">
            <Card className="bg-white/5 border-white/10">
              <CardHeader>
                <CardTitle className="text-white">Choose Your Hook</CardTitle>
                <CardDescription className="text-gray-300">
                  Select the opening hook for your video. Great hooks capture attention in the first 3 seconds.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup value={selectedHook || ""} onValueChange={onHookSelect}>
                  <div className="space-y-3">
                    {hooks.map((hook) => (
                      <div
                        key={hook.id}
                        className={`flex items-start space-x-3 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                          selectedHook === hook.id
                            ? "border-cyan-400 bg-cyan-400/10"
                            : "border-white/10 bg-black/20 hover:border-white/20"
                        }`}
                        onClick={() => onHookSelect(hook.id)}
                      >
                        <RadioGroupItem value={hook.id} id={hook.id} className="mt-1" />
                        <Label
                          htmlFor={hook.id}
                          className="flex-1 text-white cursor-pointer leading-relaxed"
                        >
                          {hook.text}
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Script Selection Tab */}
          <TabsContent value="script" className="space-y-4">
            <Card className="bg-white/5 border-white/10">
              <CardHeader>
                <CardTitle className="text-white">Choose Your Script</CardTitle>
                <CardDescription className="text-gray-300">
                  Select the full script for your video. Each version has a different approach.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup value={selectedScript || ""} onValueChange={onScriptSelect}>
                  <div className="space-y-3">
                    {scripts.map((script) => {
                      const isExpanded = expandedScripts.has(script.id);
                      const wordCount = getWordCount(script.text);
                      const readTime = calculateReadTime(script.text);

                      return (
                        <div
                          key={script.id}
                          className={`p-4 rounded-lg border-2 transition-all ${
                            selectedScript === script.id
                              ? "border-cyan-400 bg-cyan-400/10"
                              : "border-white/10 bg-black/20 hover:border-white/20"
                          }`}
                        >
                          <div className="flex items-start space-x-3">
                            <RadioGroupItem
                              value={script.id}
                              id={script.id}
                              className="mt-1"
                              onClick={() => onScriptSelect(script.id)}
                            />
                            <div className="flex-1">
                              <Label
                                htmlFor={script.id}
                                className="text-white cursor-pointer block mb-2 font-semibold"
                                onClick={() => onScriptSelect(script.id)}
                              >
                                {script.title}
                              </Label>
                              <div className="flex items-center gap-4 text-sm text-gray-400 mb-3">
                                <span className="flex items-center gap-1">
                                  <FileText className="w-4 h-4" />
                                  {wordCount} words
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock className="w-4 h-4" />
                                  {readTime} read
                                </span>
                              </div>
                              <div className="text-white leading-relaxed">
                                {isExpanded ? (
                                  <div className="whitespace-pre-wrap">
                                    {script.text}
                                  </div>
                                ) : (
                                  <div>
                                    {truncateText(script.text, 150)}
                                  </div>
                                )}
                                <Button
                                  variant="link"
                                  className="text-cyan-400 hover:text-cyan-300 mt-2 p-0"
                                  onClick={() => toggleScriptExpansion(script.id)}
                                >
                                  {isExpanded ? (
                                    <>
                                      <ChevronUp className="w-4 h-4 mr-1" />
                                      Show less
                                    </>
                                  ) : (
                                    <>
                                      <ChevronDown className="w-4 h-4 mr-1" />
                                      Read full script
                                    </>
                                  )}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Generate Button */}
        <div className="mt-8 flex justify-center">
          <Button
            size="lg"
            className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-8 py-6 text-lg font-semibold"
            onClick={onGenerate}
            disabled={!selectedHook || !selectedScript}
          >
            Generate Script & Scenes
          </Button>
        </div>

        {(!selectedHook || !selectedScript) && (
          <p className="text-center text-gray-400 mt-4 text-sm">
            Please select both a hook and a script to continue
          </p>
        )}
      </div>
    </div>
  );
}