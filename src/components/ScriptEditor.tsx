import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Copy, CheckCircle2, AlertCircle } from "lucide-react";
import { scriptSchema } from "@/lib/validation";

interface ScriptEditorProps {
  originalScript: string;
  generatedScript: string;
  onScriptChange: (script: string) => void;
  onNext: () => void;
}

export function ScriptEditor({
  originalScript,
  generatedScript,
  onScriptChange,
  onNext
}: ScriptEditorProps) {
  const [editedScript, setEditedScript] = useState(generatedScript);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string>("");
  const [charCount, setCharCount] = useState(generatedScript.length);

  useEffect(() => {
    setEditedScript(generatedScript);
    setCharCount(generatedScript.length);
  }, [generatedScript]);

  const handleScriptChange = (value: string) => {
    setEditedScript(value);
    setCharCount(value.length);
    onScriptChange(value);
    
    // Clear error when user starts typing
    if (error) setError("");
  };

  const validateAndProceed = () => {
    try {
      scriptSchema.parse({ script: editedScript });
      setError("");
      onNext();
    } catch (err) {
      if (err instanceof Error && "errors" in err) {
        const zodError = err as any;
        setError(zodError.errors[0]?.message || "Invalid script");
      }
    }
  };

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(editedScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isValid = charCount >= 10 && charCount <= 5000;

  return (
    <Card className="p-8 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm border-2">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-purple-600 to-cyan-600 bg-clip-text text-transparent">
            Review & Edit Script
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Compare the original script with our AI-enhanced version
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Original Script
            </Label>
            <div className="h-64 p-4 rounded-lg border bg-gray-50 dark:bg-gray-800 overflow-y-auto">
              <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap font-mono">
                {originalScript}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="generated-script" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                AI-Generated Script
              </Label>
              <Button
                variant="ghost"
                size="sm"
                onClick={copyToClipboard}
                className="h-8"
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-1 text-green-500" />
                    <span className="text-green-500">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-1" />
                    Copy
                  </>
                )}
              </Button>
            </div>
            <Textarea
              id="generated-script"
              value={editedScript}
              onChange={(e) => handleScriptChange(e.target.value)}
              className={`h-64 font-mono text-sm resize-none ${
                error ? "border-red-500 focus-visible:ring-red-500" : ""
              }`}
              placeholder="Edit your script here..."
            />
            <div className="flex items-center justify-between text-xs">
              <span className={`${
                isValid ? "text-gray-500" : "text-red-500"
              }`}>
                {charCount} / 5000 characters (min: 10)
              </span>
              {!isValid && (
                <span className="text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {charCount < 10 ? "Too short" : "Too long"}
                </span>
              )}
            </div>
            {error && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {error}
              </p>
            )}
          </div>
        </div>

        <Button
          onClick={validateAndProceed}
          disabled={!isValid}
          className="w-full h-12 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continue to Style Selection
        </Button>
      </div>
    </Card>
  );
}