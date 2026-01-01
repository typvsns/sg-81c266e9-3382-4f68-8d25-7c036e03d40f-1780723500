import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { VideoUpload } from "@/components/VideoUpload";
import { Film, Sparkles, Wand2, Link as LinkIcon } from "lucide-react";

export type CreateInputPayload = {
    sourceType: "url" | "upload";
    url: string;
    platform: "tiktok" | "youtube" | "instagram" | "facebook" | "other";
    stylePreset: "cinematic" | "clean" | "bold" | "documentary";
};

type Props = {
    bucket: string;
    onSubmit: (payload: CreateInputPayload) => void;
};

const platformOptions = [
    { label: "TikTok", value: "tiktok" },
    { label: "YouTube", value: "youtube" },
    { label: "Instagram", value: "instagram" },
    { label: "Facebook", value: "facebook" },
    { label: "Other", value: "other" },
] as const;

export function VideoUrlInput({ bucket, onSubmit }: Props) {
    const [tab, setTab] = useState < "url" | "upload" > ("url");
    const [platform, setPlatform] = useState < CreateInputPayload["platform"] > ("tiktok");
    const [url, setUrl] = useState("");
    const [stylePreset, setStylePreset] = useState < CreateInputPayload["stylePreset"] > ("cinematic");
    const [err, setErr] = useState < string | null > (null);

    const canSubmit = useMemo(() => {
        return url.trim().length > 0;
    }, [url]);

    function submit() {
        setErr(null);

        if (!url.trim()) {
            setErr("Add a URL or upload a video.");
            return;
        }

        onSubmit({
            sourceType: tab,
            url: url.trim(),
            platform,
            stylePreset,
        });
    }

    return (
        <div className="space-y-5">
            <div className="space-y-2">
                <Label>Platform</Label>
                <div className="flex flex-wrap gap-2">
                    {platformOptions.map((p) => (
                        <Button
                            key={p.value}
                            type="button"
                            variant={platform === p.value ? "default" : "secondary"}
                            onClick={() => setPlatform(p.value)}
                            size="sm"
                        >
                            {p.label}
                        </Button>
                    ))}
                </div>
            </div>

            <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="url">
                        <LinkIcon className="mr-2 h-4 w-4" />
                        Paste URL
                    </TabsTrigger>
                    <TabsTrigger value="upload">
                        <Film className="mr-2 h-4 w-4" />
                        Upload
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="url" className="space-y-2">
                    <Label>Video URL</Label>
                    <Input
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="Paste a video link"
                    />
                </TabsContent>

                <TabsContent value="upload" className="space-y-3">
                    <VideoUpload
                        bucket={bucket}
                        onUploaded={(publicUrl) => setUrl(publicUrl)}
                        folder="uploads"
                    />
                    {url ? (
                        <div className="text-xs text-muted-foreground break-all">
                            Uploaded URL: {url}
                        </div>
                    ) : null}
                </TabsContent>
            </Tabs>

            <div className="space-y-2">
                <Label>Style</Label>
                <div className="grid gap-3 md:grid-cols-2">
                    <button
                        type="button"
                        onClick={() => setStylePreset("cinematic")}
                        className={`rounded-xl border p-4 text-left ${stylePreset === "cinematic" ? "border-primary" : "border-border"
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4" />
                            Cinematic
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">
                            Strong contrast, dramatic pacing.
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => setStylePreset("clean")}
                        className={`rounded-xl border p-4 text-left ${stylePreset === "clean" ? "border-primary" : "border-border"
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <Wand2 className="h-4 w-4" />
                            Clean
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">
                            Minimal, readable, fast.
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => setStylePreset("bold")}
                        className={`rounded-xl border p-4 text-left ${stylePreset === "bold" ? "border-primary" : "border-border"
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4" />
                            Bold
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">
                            Punchy, high energy, big emphasis.
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => setStylePreset("documentary")}
                        className={`rounded-xl border p-4 text-left ${stylePreset === "documentary" ? "border-primary" : "border-border"
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <Film className="h-4 w-4" />
                            Documentary
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">
                            Clear structure, factual tone.
                        </div>
                    </button>
                </div>
            </div>

            {err ? (
                <Alert variant="destructive">
                    <AlertDescription>{err}</AlertDescription>
                </Alert>
            ) : null}

            <Button type="button" className="w-full" onClick={submit} disabled={!canSubmit}>
                Continue
            </Button>
        </div>
    );
}