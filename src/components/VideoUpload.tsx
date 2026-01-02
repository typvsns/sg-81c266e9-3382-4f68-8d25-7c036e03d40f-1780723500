// src/components/VideoUpload.tsx
import React, { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Upload, Loader2, CheckCircle2, AlertTriangle, X } from "lucide-react";
import { uploadVideoFileWithProgress, deleteFromStorage } from "@/services/storageService";

type Props = {
    bucket: string;
    folder?: string;
    onUploaded: (args: { publicUrl: string; storagePath: string; originalName: string }) => void;
    onCleared?: () => void;
    maxSizeMB?: number;
    accept?: string;
    label?: string;
};

export default function VideoUpload({
    bucket,
    folder = "videos",
    onUploaded,
    onCleared,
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

    const [originalName, setOriginalName] = useState < string | null > (null);
    const [storagePath, setStoragePath] = useState < string | null > (null);

    const maxBytes = useMemo(() => maxSizeMB * 1024 * 1024, [maxSizeMB]);

    const pickFile = () => inputRef.current?.click();

    const resetInput = () => {
        if (inputRef.current) inputRef.current.value = "";
    };

    const clearUpload = async () => {
        try {
            if (storagePath) {
                await deleteFromStorage(storagePath, bucket);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setOriginalName(null);
            setStoragePath(null);
            setDone(false);
            setPct(0);
            setErrorMsg(null);
            resetInput();
            if (onCleared) onCleared();
        }
    };

    const onFile = async (file: File) => {
        setErrorMsg(null);
        setDone(false);
        setPct(0);

        if (!file) return;

        if (file.size > maxBytes) {
            const msg = `File too large. Max ${maxSizeMB}MB.`;
            setErrorMsg(msg);
            toast({ title: "Upload failed", description: msg, variant: "destructive" });
            resetInput();
            return;
        }

        setIsUploading(true);
        setOriginalName(file.name);

        try {
            const result = await uploadVideoFileWithProgress(file, bucket, folder, (p) => setPct(p));

            setStoragePath(result.path);
            setDone(true);

            onUploaded({ publicUrl: result.publicUrl, storagePath: result.path, originalName: file.name });

            toast({ title: "Upload complete", description: "Video uploaded successfully." });
        } catch (e: any) {
            const msg = e?.message || "Upload failed";
            setErrorMsg(msg);
            toast({ title: "Upload failed", description: msg, variant: "destructive" });
            resetInput();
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
                    <Progress value={pct} />
                    <div className="mt-1 text-xs text-muted-foreground">{pct}%</div>
                </div>
            ) : null}

            {done && originalName ? (
                <div className="mt-3 flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <div className="text-xs text-white/80 truncate">{originalName}</div>
                    <button
                        type="button"
                        onClick={clearUpload}
                        className="ml-auto inline-flex items-center justify-center rounded-md p-1 text-red-400 hover:bg-white/10"
                        aria-label="Remove uploaded file"
                        title="Remove uploaded file"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            ) : null}
        </div>
    );
}
