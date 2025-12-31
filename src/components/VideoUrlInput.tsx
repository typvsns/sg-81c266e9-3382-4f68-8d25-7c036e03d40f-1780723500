import React, { useMemo, useState } from "react";
import { platformOptions, PlatformValue } from "./constants";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { VideoUpload } from "./VideoUpload";

type Props = {
    defaultPlatform?: PlatformValue;
    onUrlSubmit?: (args: { platform: PlatformValue; url: string }) => void;
    onFileUploaded?: (args: { platform: PlatformValue; url: string; path: string }) => void;
};

function isLikelyUrl(v: string) {
    try {
        const u = new URL(v);
        return u.protocol === "http:" || u.protocol === "https:";
    } catch {
        return false;
    }
}

export default function VideoUrlInput({
    defaultPlatform = "youtube",
    onUrlSubmit,
    onFileUploaded,
}: Props) {
    const [platform, setPlatform] = useState < PlatformValue > (defaultPlatform);
    const [url, setUrl] = useState("");
    const [error, setError] = useState("");

    const helper = useMemo(() => {
        if (platform === "youtube") return "Paste a YouTube URL.";
        if (platform === "tiktok") return "Paste a TikTok URL.";
        return "Paste an Instagram URL.";
    }, [platform]);

    function submitUrl(e: React.FormEvent) {
        e.preventDefault();
        setError("");

        const trimmed = url.trim();
        if (!trimmed) {
            setError("Paste a URL first.");
            return;
        }
        if (!isLikelyUrl(trimmed)) {
            setError("That does not look like a valid URL.");
            return;
        }

        if (typeof onUrlSubmit === "function") {
            onUrlSubmit({ platform, url: trimmed });
        }
    }

    return (
        <div className="space-y-5">
            <div className="space-y-2">
                <div className="text-sm font-medium">Platform</div>

                <div className="grid grid-cols-3 gap-2">
                    {platformOptions.map((p) => (
                        <Button
                            key={p.value}
                            type="button"
                            variant={platform === p.value ? "default" : "secondary"}
                            onClick={() => setPlatform(p.value)}
                        >
                            {p.label}
                        </Button>
                    ))}
                </div>

                <div className="text-xs text-muted-foreground">{helper}</div>
            </div>

            <form onSubmit={submitUrl} className="space-y-3">
                <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                        placeholder="Paste a video URL"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                    />
                    <Button type="submit" className="sm:w-32">
                        Use URL
                    </Button>
                </div>
            </form>

            <div className="space-y-2">
                <div className="text-sm font-medium">Upload</div>
                <VideoUpload
                    onUploaded={({ url: uploadedUrl, path }) => {
                        if (typeof onFileUploaded === "function") {
                            onFileUploaded({ platform, url: uploadedUrl, path });
                        }
                    }}
                />
                <div className="text-xs text-muted-foreground">
                    Uploads go to your Supabase Storage bucket. If your bucket is not public, you must use
                    signed URLs when you play the video back.
                </div>
            </div>

            {error ? (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            ) : null}
        </div>
    );
}