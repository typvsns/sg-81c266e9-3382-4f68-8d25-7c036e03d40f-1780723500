import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Youtube, Instagram, Video, Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { videoUrlSchema, type VideoUrlInput } from "@/lib/validation";

interface VideoUrlInputProps {
  onSubmit: (data: { url: string; platform: "youtube" | "instagram" | "tiktok" }) => Promise<void>;
}

export function VideoUrlInput({ onSubmit }: VideoUrlInputProps) {
  const [url, setUrl] = useState("");
  const [platform, setPlatform] = useState<"youtube" | "instagram" | "tiktok">("youtube");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ url?: string; platform?: string }>({});

  const validateAndSubmit = async () => {
    try {
      // Validate input
      const validatedData = videoUrlSchema.parse({ url, platform });
      setErrors({});
      setIsLoading(true);
      
      await onSubmit(validatedData);
    } catch (error) {
      if (error instanceof Error && "errors" in error) {
        const zodError = error as any;
        const fieldErrors: { url?: string; platform?: string } = {};
        zodError.errors.forEach((err: any) => {
          if (err.path[0]) {
            fieldErrors[err.path[0] as "url" | "platform"] = err.message;
          }
        });
        setErrors(fieldErrors);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const platforms = [
    { id: "youtube", name: "YouTube", icon: Youtube, color: "text-red-500" },
    { id: "instagram", name: "Instagram", icon: Instagram, color: "text-pink-500" },
    { id: "tiktok", name: "TikTok", icon: Video, color: "text-cyan-500" }
  ] as const;

  return (
    <Card className="p-8 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm border-2">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-purple-600 to-cyan-600 bg-clip-text text-transparent">
            Paste Video URL
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Enter a URL from YouTube, Instagram, or TikTok to get started
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="platform" className="text-sm font-medium">
              Select Platform
            </Label>
            <div className="grid grid-cols-3 gap-3">
              {platforms.map((p) => {
                const Icon = p.icon;
                const isSelected = platform === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPlatform(p.id);
                      setErrors({ ...errors, platform: undefined });
                    }}
                    className={`
                      flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all
                      ${isSelected 
                        ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20" 
                        : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                      }
                    `}
                  >
                    <Icon className={`w-6 h-6 ${isSelected ? p.color : "text-gray-400"}`} />
                    <span className={`text-sm font-medium ${isSelected ? "text-purple-600 dark:text-purple-400" : "text-gray-600 dark:text-gray-400"}`}>
                      {p.name}
                    </span>
                  </button>
                );
              })}
            </div>
            {errors.platform && (
              <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.platform}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="videoUrl" className="text-sm font-medium">
              Video URL
            </Label>
            <Input
              id="videoUrl"
              type="url"
              placeholder={`Paste ${platform === "youtube" ? "YouTube" : platform === "instagram" ? "Instagram" : "TikTok"} URL here...`}
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setErrors({ ...errors, url: undefined });
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !isLoading) {
                  validateAndSubmit();
                }
              }}
              className={`h-12 ${errors.url ? "border-red-500 focus-visible:ring-red-500" : ""}`}
              disabled={isLoading}
            />
            {errors.url && (
              <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.url}
              </p>
            )}
          </div>

          {Object.keys(errors).length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Please fix the errors above before continuing.
              </AlertDescription>
            </Alert>
          )}

          <Button
            onClick={validateAndSubmit}
            disabled={isLoading || !url}
            className="w-full h-12 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white font-semibold"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Analyzing Video...
              </>
            ) : (
              "Analyze Video"
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}