// src/components/VideoUpload.tsx
import React, { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Upload, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { uploadVideoFileWithProgress } from "@/services/storageService";

type Props = {
    bucket: string;
    folder?: string;
    onUploaded: (args: { publicUrl: string; storagePath: string }) => void;
    maxSizeMB?: number;
    accept?: string;
    label?: string;
};

export default function VideoUpload({
    bucket,
    folder = "videos",
    onUploaded,
    maxSizeMB = 200,
    accept = "video/*",
    label = "Choose File",
}: Props) {
    const { toast } = useToast();
    const inputRef = useRef < HTMLInputElement | null > (null);

    const [isUploading, setIsUploading] = useState(false);
    const [pct, setPct] = useState < number > (0);
    const [done, setDone] = useState(false);
    const [errorMsg, setErrorMsg] = useState < string | null > (null);

    const maxBytes = useMemo(() => maxSizeMB * 1024 * 1024, [maxSizeMB]);

    const pickFile = () => inputRef.current?.click();

    const onFile = async (file: File) => {
        setErrorMsg(null);
        setDone(false);
        setPct(0);

        if (!file) return;

        if (file.size > maxBytes) {
            const msg = `File too large. Max ${maxSizeMB}MB.`;
            setErrorMsg(msg);
            toast({ title: "Upload failed", description: msg, variant: "destructive" });
            return;
        }

        setIsUploading(true);

        try {
            const result = await uploadVideoFileWithProgress(file, bucket, folder, (p) => setPct(p));

            setDone(true);
            onUploaded({ publicUrl: result.publicUrl, storagePath: result.path });

            toast({ title: "Upload complete", description: "Video uploaded successfully." });
        } catch (e: any) {
            const msg = e?.message || "Upload failed";
            setErrorMsg(msg);
            toast({ title: "Upload failed", description: msg, variant: "destructive" });
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="w-full">
            <input
                ref={inputRef}
                type="file"
                accept={accept}
                className="hidden"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onFile(file);
                }}
            />

            <div className="flex items-center gap-3">
                <Button type="button" onClick={pickFile} disabled={isUploading} className="gap-2">
                    {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    {label}
                </Button>

                {done && !errorMsg ? (
                    <div className="flex items-center gap-2 text-sm text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" />
                        Uploaded
                    </div>
                ) : null}

                {errorMsg ? (
                    <div className="flex items-center gap-2 text-sm text-red-400">
                        <AlertTriangle className="h-4 w-4" />
                        {errorMsg}
                    </div>
                ) : null}
            </div>

            {isUploading ? (
                <div className="mt-3">
                    <Progress value={pct || 10} />
                    <div className="mt-1 text-xs text-muted-foreground">Uploading…</div>
                </div>
            ) : null}
        </div>
    );
}