import React, { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Upload, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { uploadVideoFile } from "@/services/storageService";

type Props = {
    bucket: string;
    onUploaded: (payload: { bucket: string; path: string; publicUrl?: string }) => void;
    accept?: string;
    maxSizeMb?: number;
};

export function VideoUpload({
    bucket,
    onUploaded,
    accept = "video/*",
    maxSizeMb = 500,
}: Props) {
    const { toast } = useToast();
    const inputRef = useRef < HTMLInputElement | null > (null);

    const [isUploading, setIsUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [uploadedPath, setUploadedPath] = useState < string | null > (null);
    const [error, setError] = useState < string | null > (null);

    const maxBytes = useMemo(() => maxSizeMb * 1024 * 1024, [maxSizeMb]);

    const pickFile = () => inputRef.current?.click();

    const onFileSelected = async (file?: File | null) => {
        setError(null);
        setUploadedPath(null);
        setProgress(0);

        if (!file) return;

        if (file.size > maxBytes) {
            const msg = `File too large. Max is ${maxSizeMb}MB.`;
            setError(msg);
            toast({ title: "Upload failed", description: msg, variant: "destructive" });
            return;
        }

        try {
            setIsUploading(true);

            const session = await supabase.auth.getSession();
            const userId = session?.data?.session?.user?.id;
            if (!userId) {
                const msg = "You must be logged in to upload.";
                setError(msg);
                toast({ title: "Upload failed", description: msg, variant: "destructive" });
                return;
            }

            const result = await uploadVideoFile(bucket, file, userId, (p) => setProgress(p));

            setUploadedPath(result.path);
            toast({ title: "Upload complete", description: "Your video is ready." });

            onUploaded({
                bucket,
                path: result.path,
                publicUrl: result.publicUrl,
            });
        } catch (e: any) {
            const msg = e?.message || "Upload failed.";
            setError(msg);
            toast({ title: "Upload failed", description: msg, variant: "destructive" });
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="space-y-3">
            <input
                ref={inputRef}
                type="file"
                accept={accept}
                className="hidden"
                onChange={(e) => onFileSelected(e.target.files?.[0] || null)}
            />

            <div className="flex items-center gap-2">
                <Button type="button" onClick={pickFile} disabled={isUploading}>
                    {isUploading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Uploading
                        </>
                    ) : (
                        <>
                            <Upload className="mr-2 h-4 w-4" />
                            Upload video
                        </>
                    )}
                </Button>

                {uploadedPath ? (
                    <div className="flex items-center gap-2 text-sm text-green-600">
                        <CheckCircle2 className="h-4 w-4" />
                        Uploaded
                    </div>
                ) : null}

                {error ? (
                    <div className="flex items-center gap-2 text-sm text-red-600">
                        <AlertTriangle className="h-4 w-4" />
                        {error}
                    </div>
                ) : null}
            </div>

            {isUploading ? <Progress value={progress} /> : null}
        </div>
    );
}