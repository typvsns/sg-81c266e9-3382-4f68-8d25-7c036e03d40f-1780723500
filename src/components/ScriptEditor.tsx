import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { scriptSchema } from "@/lib/validation";
import { AlertCircle, Wand2, FileText, Check, Copy } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ScriptEditorProps {
  originalScript: string;
  generatedScript: string;
  onConfirm: (editedScript: string) => void;
  videoMetadata: {
    title?: string;
    description?: string;
    duration?: string;
    thumbnail?: string;
  };
}

export function ScriptEditor({ originalScript, generatedScript, onConfirm, videoMetadata }: ScriptEditorProps) {
  const [script, setScript] = useState(generatedScript);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("generated");

  // Reset script when generatedScript changes
  useEffect(() => {
    setScript(generatedScript);
  }, [generatedScript]);

  const handleConfirm = () => {
    try {
      const result = scriptSchema.safeParse({ script });
      if (!result.success) {
        setError(result.error.errors[0].message);
        return;
      }
      onConfirm(script);
    } catch (err) {
      setError("Script validation failed");
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      console.error("Failed to copy", err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
      {/* Sidebar - Video Details */}
      <div className="lg:col-span-1 space-y-6">
        <Card className="bg-black/40 border-white/10 backdrop-blur-md text-white overflow-hidden">
          <div className="aspect-video relative bg-black/50">
            {videoMetadata.thumbnail ? (
              <img 
                src={videoMetadata.thumbnail} 
                alt="Video thumbnail" 
                className="w-full h-full object-cover opacity-80"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white/20">
                No Thumbnail
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4">
              <Badge variant="secondary" className="mb-2 bg-cyan-400/20 text-cyan-300 border-cyan-400/30 hover:bg-cyan-400/30">
                {videoMetadata.duration || "0:00"}
              </Badge>
              <h3 className="font-bold text-lg leading-tight line-clamp-2">{videoMetadata.title || "Untitled Video"}</h3>
            </div>
          </div>
          <CardContent className="pt-6">
            <h4 className="text-sm font-semibold text-white/50 mb-2 uppercase tracking-wider">Original Description</h4>
            <p className="text-sm text-white/70 line-clamp-4 bg-white/5 p-3 rounded-lg border border-white/5">
              {videoMetadata.description || "No description available."}
            </p>
          </CardContent>
        </Card>
        
        <div className="bg-gradient-to-br from-purple-500/10 to-cyan-400/10 rounded-xl p-6 border border-white/10 backdrop-blur-md">
          <div className="flex items-center gap-3 mb-4 text-purple-200">
            <Wand2 className="w-5 h-5 text-cyan-400" />
            <span className="font-semibold">AI Enhancements</span>
          </div>
          <ul className="space-y-3 text-sm text-white/70">
            <li className="flex gap-2">
              <Check className="w-4 h-4 text-green-400 mt-0.5" />
              <span>Optimized hooks for retention</span>
            </li>
            <li className="flex gap-2">
              <Check className="w-4 h-4 text-green-400 mt-0.5" />
              <span>Clear call-to-action added</span>
            </li>
            <li className="flex gap-2">
              <Check className="w-4 h-4 text-green-400 mt-0.5" />
              <span>Pacing adjusted for short-form</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Main - Editor */}
      <div className="lg:col-span-2">
        <Card className="bg-black/40 border-white/10 backdrop-blur-md text-white h-full flex flex-col shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-2xl font-bold font-['Outfit']">Review Script</CardTitle>
              <CardDescription className="text-purple-200">Edit the generated script before video creation</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col gap-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <TabsList className="bg-white/5 border border-white/10">
                  <TabsTrigger value="generated" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white text-white/60">
                    <Wand2 className="w-4 h-4 mr-2" />
                    AI Enhanced
                  </TabsTrigger>
                  <TabsTrigger value="original" className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-white/60">
                    <FileText className="w-4 h-4 mr-2" />
                    Original Transcript
                  </TabsTrigger>
                </TabsList>
                
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-white/60 hover:text-white hover:bg-white/10"
                  onClick={() => copyToClipboard(activeTab === "generated" ? script : originalScript)}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy
                </Button>
              </div>

              <TabsContent value="generated" className="flex-1 mt-0">
                <Textarea
                  value={script}
                  onChange={(e) => {
                    setScript(e.target.value);
                    if (error) setError(null);
                  }}
                  className="h-[400px] bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-cyan-400/50 focus:bg-white/10 focus:ring-cyan-400/20 text-lg leading-relaxed resize-none p-6 font-['JetBrains_Mono'] rounded-xl"
                  placeholder="Your script will appear here..."
                />
              </TabsContent>

              <TabsContent value="original" className="flex-1 mt-0">
                <Textarea
                  value={originalScript}
                  readOnly
                  className="h-[400px] bg-black/20 border-white/5 text-white/50 text-sm leading-relaxed resize-none p-6 font-['JetBrains_Mono'] rounded-xl"
                />
              </TabsContent>
            </Tabs>

            {error && (
              <div className="flex items-center gap-2 text-red-400 bg-red-500/10 p-4 rounded-lg border border-red-500/20 animate-in fade-in">
                <AlertCircle className="h-5 w-5" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            <div className="flex justify-end pt-4">
              <Button 
                onClick={handleConfirm}
                className="bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white shadow-lg shadow-purple-500/25 px-8 h-12 text-lg font-semibold rounded-lg hover:scale-105 transition-all duration-200"
              >
                Looks Good, Continue
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}