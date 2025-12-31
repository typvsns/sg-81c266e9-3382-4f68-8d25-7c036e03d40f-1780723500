import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import VideoUpload from "@/components/VideoUpload";

interface VideoUrlInputProps {
    onVideoReady: (videoUrl: string) => void;
}

export default function VideoUrlInput({ onVideoReady }: VideoUrlInputProps) {
    const { toast } = useToast();
    const [url, setUrl] = useState("");

    const canUse = useMemo(() => {
        const u = url.trim();
        if (!u) return false;
        try {
            new URL(u);
            return true;
        } catch {
            return false;
        }
    }, [url]);

    function useUrl() {
        if (!canUse) {
            toast({
                title: "Invalid URL",
                description: "Paste a valid video URL.",
                variant: "destructive",
            });
            return;
        }
        onVideoReady(url.trim());
        toast({
            title: "Video ready",
            description: "Scroll down and click Analyze Video.",
        });
    }

    return (
        <div className="w-full">
            <div className="flex items-center gap-3">
                <div className="flex-1">
                    <Input
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="Paste a video URL"
                    />
                </div>
                <Button type="button" onClick={useUrl} disabled={!canUse}>
                    Use URL
                </Button>
            </div>

            <VideoUpload
                onUploaded={(uploadedUrl) => {
                    onVideoReady(uploadedUrl);
                }}
            />
        </div>
    );
}