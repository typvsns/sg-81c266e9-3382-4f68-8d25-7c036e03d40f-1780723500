import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { VideoMetadata, SceneDescription } from "@/types";

interface ScriptEditorProps {
  originalScript: string;
  generatedScript: string;
  scenes: SceneDescription[];
  metadata: VideoMetadata;
  onContinue: (editedScript: string, editedScenes: SceneDescription[]) => void;
  onBack: () => void;
}

export function ScriptEditor({
  originalScript,
  generatedScript,
  scenes: initialScenes,
  metadata,
  onContinue,
  onBack,
}: ScriptEditorProps) {
  const [editedScript, setEditedScript] = useState(generatedScript);
  const [editedScenes, setEditedScenes] = useState<SceneDescription[]>(initialScenes);
  const [showOriginal, setShowOriginal] = useState(false);
  const [activeTab, setActiveTab] = useState<"script" | "scenes">("script");

  const handleCopy = async () => {
    await navigator.clipboard.writeText(editedScript);
  };

  const handleSceneUpdate = (index: number, field: keyof SceneDescription, value: string | number) => {
    const updated = [...editedScenes];
    updated[index] = { ...updated[index], [field]: value };
    setEditedScenes(updated);
  };

  return (
    <div className="w-full space-y-6">
      {/* Video Info Card */}
      <div className="card-enhanced rounded-xl p-6 space-y-4">
        <div className="flex items-start gap-4">
          {metadata.thumbnail && (
            <img
              src={metadata.thumbnail}
              alt={metadata.title}
              className="w-32 h-20 object-cover rounded-lg border-2 border-purple-300 shadow-lg"
            />
          )}
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-xl text-gray-900 mb-1 line-clamp-2">
              {metadata.title}
            </h3>
            <p className="text-sm text-gray-600">
              {metadata.channel || metadata.username}
            </p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 border-b-2 border-white/30">
        <button
          onClick={() => setActiveTab("script")}
          className={`px-6 py-3 font-semibold transition-all ${
            activeTab === "script"
              ? "text-cyan-500 border-b-2 border-cyan-500 -mb-[2px]"
              : "text-white/80 hover:text-white"
          }`}
        >
          📝 Script
        </button>
        <button
          onClick={() => setActiveTab("scenes")}
          className={`px-6 py-3 font-semibold transition-all ${
            activeTab === "scenes"
              ? "text-cyan-500 border-b-2 border-cyan-500 -mb-[2px]"
              : "text-white/80 hover:text-white"
          }`}
        >
          🎬 Scenes ({editedScenes.length})
        </button>
      </div>

      {/* Script Tab */}
      {activeTab === "script" && (
        <>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white drop-shadow">
              {showOriginal ? "Original Script" : "AI-Generated Script"}
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowOriginal(!showOriginal)}
              className="btn-secondary"
            >
              {showOriginal ? "Show Generated" : "Show Original"}
            </Button>
          </div>

          {showOriginal ? (
            <div className="card-enhanced rounded-xl p-6">
              <div className="prose prose-lg max-w-none">
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {originalScript}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <Textarea
                value={editedScript}
                onChange={(e) => setEditedScript(e.target.value)}
                className="input-enhanced min-h-[400px] text-base leading-relaxed resize-none"
                placeholder="Edit your script here..."
              />
              <div className="flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopy}
                  className="text-white/80 hover:text-white hover:bg-white/10"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Copy Script
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Scenes Tab */}
      {activeTab === "scenes" && (
        <div className="space-y-4">
          {editedScenes.length === 0 ? (
            <div className="card-enhanced rounded-xl p-8 text-center">
              <p className="text-gray-600">No scenes generated yet. AI will create scene breakdowns during analysis.</p>
            </div>
          ) : (
            editedScenes.map((scene, index) => (
              <div key={scene.sceneNumber} className="card-enhanced rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-lg text-gray-900">
                    Scene {scene.sceneNumber} <span className="text-sm text-gray-500 ml-2">{scene.timestamp}</span>
                  </h4>
                  <span className="text-sm text-cyan-600 font-bold bg-cyan-100 px-3 py-1 rounded-full">{scene.duration}s</span>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Narration</label>
                    <Textarea
                      value={scene.narration}
                      onChange={(e) => handleSceneUpdate(index, "narration", e.target.value)}
                      className="input-enhanced min-h-[80px] text-sm"
                      placeholder="What's being said in this scene..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Visual Description</label>
                    <Textarea
                      value={scene.visualDescription}
                      onChange={(e) => handleSceneUpdate(index, "visualDescription", e.target.value)}
                      className="input-enhanced min-h-[100px] text-sm"
                      placeholder="Describe what's shown on screen..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Image Style</label>
                      <input
                        type="text"
                        value={scene.imageStyle}
                        onChange={(e) => handleSceneUpdate(index, "imageStyle", e.target.value)}
                        className="input-enhanced w-full text-sm"
                        placeholder="cinematic, vibrant, etc."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Camera Angle</label>
                      <input
                        type="text"
                        value={scene.cameraAngle}
                        onChange={(e) => handleSceneUpdate(index, "cameraAngle", e.target.value)}
                        className="input-enhanced w-full text-sm"
                        placeholder="close-up, wide shot, etc."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Lighting</label>
                      <input
                        type="text"
                        value={scene.lighting}
                        onChange={(e) => handleSceneUpdate(index, "lighting", e.target.value)}
                        className="input-enhanced w-full text-sm"
                        placeholder="dramatic, bright, etc."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Mood</label>
                      <input
                        type="text"
                        value={scene.mood}
                        onChange={(e) => handleSceneUpdate(index, "mood", e.target.value)}
                        className="input-enhanced w-full text-sm"
                        placeholder="exciting, mysterious, etc."
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4">
        <Button
          variant="outline"
          onClick={onBack}
          className="btn-secondary flex-1 py-6 text-base"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </Button>
        <Button
          onClick={() => onContinue(editedScript, editedScenes)}
          disabled={!editedScript.trim()}
          className="btn-primary flex-1 py-6 text-base"
        >
          Continue to Styling
          <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Button>
      </div>
    </div>
  );
}