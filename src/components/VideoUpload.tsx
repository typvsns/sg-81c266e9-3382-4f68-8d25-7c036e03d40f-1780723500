"use client";

import React, { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Upload, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { uploadVideoFileWithProgress } from "@/services/StorageService";

type Props = {
    bucket: string;
    onUploaded?: (publicUrl: string) => void;
};

export function VideoUpload({ bucket, onUploaded }: Props) {
    const { toast } = useToast();
    const inputRef = useRef < HTMLInputElement | null > (null);

    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState < "idle" | "ok" | "error" > ("idle");
    const [errorMsg, setErrorMsg] = useState < string | null > (null);

    const canPick = useMemo(() => !uploading, [uploading]);

    async function handlePick() {
        if (!canPick) return;
        inputRef.current?.click();
    }

    async function handleFileSelected(file: File | null) {
        if (!file) return;

        setUploading(true);
        setProgress(0);
        setStatus("idle");
        setErrorMsg(null);

        try {
            const { data } = await supabase.auth.getUser();
            const userId = data.user?.id;

            if (!userId) {
                throw new Error("You must be signed in to upload.");
            }

            const { url, error } = await uploadVideoFileWithProgress(
                file,
                userId,
                bucket,
                (pct) => setProgress(pct)
            );

            if (error || !url) {
                throw error || new Error("Upload failed.");
            }

            setProgress(100);
            setStatus("ok");
            onUploaded?.(url);

            toast({
                title: "Upload complete",
                description: "Your video is ready.",
            });
        } catch (e: any) {
            setStatus("error");
            setErrorMsg(e?.message || "Upload failed");
            toast({
                title: "Upload failed",
                description: e?.message || "Upload failed",
                variant: "destructive",
            });
        } finally {
            setUploading(false);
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
                    const f = e.target.files?.[0] || null;
                    e.target.value = "";
                    handleFileSelected(f);
                }}
            />

            <Button type="button" onClick={handlePick} disabled={!canPick} className="w-full">
                {uploading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Uploading
                    </>
                ) : (
                    <>
                        <Upload className="mr-2 h-4 w-4" />
                        Choose video
                    </>
                )}
            </Button>

            {uploading ? <Progress value={progress} /> : null}

            <div className="flex items-center gap-2 text-sm">
                {status === "ok" ? (
                    <>
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <span>Uploaded</span>
                    </>
                ) : null}

                {status === "error" ? (
                    <>
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                        <span>{errorMsg || "Upload failed"}</span>
                    </>
                ) : null}
            </div>
        </div>
    );
}