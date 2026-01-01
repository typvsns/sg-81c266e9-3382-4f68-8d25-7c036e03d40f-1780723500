import React, { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Upload, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { uploadVideoFile } from "@/services/storageService";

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
    label = "Upload video",
}: Props) {
    const { toast } = useToast();
    const inputRef = useRef < HTMLInputElement | null > (null);

    const [isUploading, setIsUploading] = useState(false);
    const [done, setDone] = useState(false);
    const [errorMsg, setErrorMsg] = useState < string | null > (null);

    const maxBytes = useMemo(() => maxSizeMB * 1024 * 1024, [maxSizeMB]);

    const pickFile = () => inputRef.current?.click();

    const onFile = async (file: File) => {
        setErrorMsg(null);
        setDone(false);

        if (!file) return;

        if (file.size > maxBytes) {
            setErrorMsg(`File too large. Max ${maxSizeMB}MB.`);
            toast({
                title: "Upload failed",
                description: `File too large. Max ${maxSizeMB}MB.`,
                variant: "destructive",
            });
            return;
        }

        setIsUploading(true);

        try {
            const result = await uploadVideoFile(file, bucket, folder);

            setDone(true);
            onUploaded({ publicUrl: result.publicUrl, storagePath: result.path });

            toast({
                title: "Upload complete",
                description: "Video uploaded successfully.",
            });
        } catch (e: any) {
            const msg = e?.message || "Upload failed";
            setErrorMsg(msg);
            toast({
                title: "Upload failed",
                description: msg,
                variant: "destructive",
            });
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
                <Button
                    type="button"
                    onClick={pickFile}
                    disabled={isUploading}
                    className="gap-2"
                >
                    {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    {label}
                </Button>

                {done && !errorMsg && (
                    <div className="flex items-center gap-2 text-sm text-emerald-600">
                        <CheckCircle2 className="h-4 w-4" />
                        Uploaded
                    </div>
                )}

                {errorMsg && (
                    <div className="flex items-center gap-2 text-sm text-red-600">
                        <AlertTriangle className="h-4 w-4" />
                        {errorMsg}
                    </div>
                )}
            </div>

            {isUploading && (
                <div className="mt-3">
                    <Progress value={35} />
                    <div className="mt-1 text-xs text-muted-foreground">Uploading…</div>
                </div>
            )}
        </div>
    );
}