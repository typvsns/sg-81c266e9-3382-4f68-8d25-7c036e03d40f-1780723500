import React, { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Upload } from "lucide-react";
import { uploadVideoToSupabaseStorage } from "@/services/storageService";

type Props = {
    bucket: string;
    onUploaded: (publicUrl: string) => void;
    folder?: string;
};

export function VideoUpload({ bucket, onUploaded, folder }: Props) {
    const inputRef = useRef < HTMLInputElement | null > (null);
    const [isUploading, setIsUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [errorMsg, setErrorMsg] = useState < string | null > (null);

    async function handleFile(file: File) {
        setErrorMsg(null);
        setIsUploading(true);
        setProgress(0);

        try {
            const res = await uploadVideoToSupabaseStorage({
                file,
                bucket,
                folder,
                onProgress: (pct) => setProgress(pct),
            });

            onUploaded(res.publicUrl);
        } catch (e: any) {
            setErrorMsg(e?.message || "Upload failed.");
        } finally {
            setIsUploading(false);
        }
    }

    return (
        <div className="space-y-3">
            <input
                ref={inputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleFile(f);
                    e.currentTarget.value = "";
                }}
            />

            <Button
                type="button"
                variant="secondary"
                disabled={isUploading}
                onClick={() => inputRef.current?.click()}
                className="w-full"
            >
                <Upload className="mr-2 h-4 w-4" />
                {isUploading ? "Uploading" : "Upload a video file"}
            </Button>

            {isUploading ? (
                <div className="space-y-2">
                    <Progress value={progress} />
                    <div className="text-xs text-muted-foreground">{progress}%</div>
                </div>
            ) : null}

            {errorMsg ? (
                <Alert variant="destructive">
                    <AlertDescription>{errorMsg}</AlertDescription>
                </Alert>
            ) : null}
        </div>
    );
}