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
    const [pct, setPct] = useState(0);
    const [done, setDone] = useState(false);
    const [errorMsg, setErrorMsg] = useState < string | null > (null);

    const [uploadedName, setUploadedName] = useState < string | null > (null);
    const [uploadedPath, setUploadedPath] = useState < string | null > (null);

    const maxBytes = useMemo(() => maxSizeMB * 1024 * 1024, [maxSizeMB]);

    const reset = () => {
        setIsUploading(false);
        setPct(0);
        setDone(false);
        setErrorMsg(null);
        setUploadedName(null);
        setUploadedPath(null);
        if (inputRef.current) inputRef.current.value = "";
    };

    const pickFile = () => {
        if (done && uploadedPath) return;
        inputRef.current?.click();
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
            return;
        }

        setIsUploading(true);

        try {
            const result = await uploadVideoFileWithProgress(file, bucket, folder, (p) => setPct(p));

            setDone(true);
            setUploadedName(file.name);
            setUploadedPath(result.path);

            onUploaded({ publicUrl: result.publicUrl, storagePath: result.path, originalName: file.name });

            toast({ title: "Upload complete", description: "Video uploaded successfully." });
        } catch (e: any) {
            const msg = e?.message || "Upload failed";
            setErrorMsg(msg);
            toast({ title: "Upload failed", description: msg, variant: "destructive" });
        } finally {
            setIsUploading(false);
        }
    };

    const removeUpload = async () => {
        if (!uploadedPath) {
            reset();
            onCleared?.();
            return;
        }

        try {
            setIsUploading(true);
            await deleteFromStorage(uploadedPath, bucket);
            toast({ title: "Removed", description: "Upload removed." });
            reset();
            onCleared?.();
        } catch (e: any) {
            const msg = e?.message || "Delete failed";
            toast({ title: "Delete failed", description: msg, variant: "destructive" });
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
                <Button type="button" onClick={pickFile} disabled={isUploading || (done && !!uploadedPath)} className="gap-2">
                    {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    {done && uploadedPath ? "Uploaded" : label}
                </Button>

                {done && !errorMsg && uploadedName ? (
                    <div className="flex items-center gap-2 text-sm text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" />
                        <span className="text-emerald-300">{uploadedName}</span>
                        <button
                            type="button"
                            onClick={removeUpload}
                            disabled={isUploading}
                            className="ml-2 inline-flex items-center justify-center rounded-md p-1 text-red-400 hover:text-red-300"
                            aria-label="Remove upload"
                            title="Remove upload"
                        >
                            <X className="h-4 w-4" />
                        </button>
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
        </div>
    );
}