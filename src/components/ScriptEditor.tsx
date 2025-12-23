import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { FileEdit, Copy, Check, ArrowRight } from "lucide-react";

interface ScriptEditorProps {
  originalScript: string;
  generatedScript: string;
  onScriptUpdate: (script: string) => void;
  onContinue: () => void;
}

export function ScriptEditor({
  originalScript,
  generatedScript,
  onScriptUpdate,
  onContinue,
}: ScriptEditorProps) {
  const [editedScript, setEditedScript] = useState(generatedScript);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(editedScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUpdate = () => {
    onScriptUpdate(editedScript);
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-purple-950/20 to-cyan-950/20 border-purple-500/20">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileEdit className="w-6 h-6 text-cyan-400" />
            <h3 className="text-xl font-bold text-white">AI-Generated Script</h3>
          </div>
          <Badge className="bg-green-500/20 text-green-400 border-green-500/50">
            Ready to Edit
          </Badge>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-400">Original Script</label>
            <div className="bg-black/40 border border-gray-700 rounded-lg p-4 h-64 overflow-y-auto">
              <p className="text-sm text-gray-300 whitespace-pre-wrap font-mono">
                {originalScript}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-400">Generated Script</label>
            <Textarea
              value={editedScript}
              onChange={(e) => setEditedScript(e.target.value)}
              className="bg-black/40 border-purple-500/30 text-white h-64 font-mono resize-none"
              placeholder="Edit your script here..."
            />
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <Button
            onClick={handleCopy}
            variant="outline"
            className="border-gray-600 text-gray-300 hover:bg-gray-800"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 mr-2" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 mr-2" />
                Copy Script
              </>
            )}
          </Button>
          <Button
            onClick={() => {
              handleUpdate();
              onContinue();
            }}
            className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500"
          >
            Continue to Styling
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </Card>
  );
}