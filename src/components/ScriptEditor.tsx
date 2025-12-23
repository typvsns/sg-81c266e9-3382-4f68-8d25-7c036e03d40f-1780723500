import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { VideoMetadata } from "@/types";

interface ScriptEditorProps {
  originalScript: string;
  generatedScript: string;
  metadata: VideoMetadata;
  onContinue: (editedScript: string) => void;
  onBack: () => void;
}

export function ScriptEditor({
  originalScript,
  generatedScript,
  metadata,
  onContinue,
  onBack,
}: ScriptEditorProps) {
  const [editedScript, setEditedScript] = useState(generatedScript);
  const [showOriginal, setShowOriginal] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(editedScript);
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
              className="w-32 h-20 object-cover rounded-lg border-2 border-purple-700/50"
            />
          )}
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-xl text-white mb-1 line-clamp-2">
              {metadata.title}
            </h3>
            <p className="text-sm text-gray-400">
              {metadata.channel || metadata.username}
            </p>
          </div>
        </div>
      </div>

      {/* Script Comparison Toggle */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-white">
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

      {/* Script Display/Editor */}
      {showOriginal ? (
        <div className="card-enhanced rounded-xl p-6">
          <div className="prose prose-invert max-w-none">
            <p className="text-gray-200 whitespace-pre-wrap leading-relaxed">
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
              className="text-gray-400 hover:text-white"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copy Script
            </Button>
          </div>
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
          onClick={() => onContinue(editedScript)}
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