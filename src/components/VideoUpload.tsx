"use client";

import React, { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type VideoUploadProps = {
    projectId?: string;
    folder?: string;
    onUploaded?: (publicUrl: string) => void;
    onError?: (err: unknown) => void;
    disabled?: boolean;
    className?: string;
};

function safeSlug(input: string) {
    return (input || "video")
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "_")
        .replace(/[^a-z0-9_\.]/g, "");
}

export default function VideoUpload({
    projectId,
    folder,
    onUploaded,
    onError,
    disabled,
    className,
}: VideoUploadProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [lastUrl, setLastUrl] = useState < string > ("");
    const [errorMsg, setErrorMsg] = useState < string > ("");

    const baseFolder = useMemo(() => {
        const pid = projectId || "general";
        const f = folder || "videos";
        return `${f}/${pid}`;
    }, [projectId, folder]);

    const uploadOnly = useCallback(
        async (file: File) => {
            setErrorMsg("");
            setIsUploading(true);

            try {
                const ts = Date.now();
                const cleanName = safeSlug(file.name);
                const path = `${baseFolder}/${ts}_${cleanName}`;

                // This expects you already have this helper, because your logs show storageService.ts exists.
                // It should upload to Supabase Storage and return the public URL string.
                const mod = await import("@/services/storageService");
                const uploadVideoFile = (mod as any).uploadVideoFile as
                    | ((file: File, path: string) => Promise<string>)
                    | undefined;

                if (typeof uploadVideoFile !== "function") {
                    throw new Error(
                        "uploadVideoFile is missing. Expected export uploadVideoFile(file, path) in /src/services/storageService.ts"
                    );
                }

                const publicUrl = await uploadVideoFile(file, path);

                setLastUrl(publicUrl);

                // FIX 1: guard onUploaded
                if (typeof onUploaded === "function") {
                    onUploaded(publicUrl);
                }
            } catch (err) {
                console.error(err);
                const msg =
                    err instanceof Error ? err.message : "Upload failed. Check console.";
                setErrorMsg(msg);
                if (typeof onError === "function") onError(err);
            } finally {
                setIsUploading(false);
            }
        },
        [baseFolder, onUploaded, onError]
    );

    const onFilePicked = useCallback(
        async (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (!file) return;

            // reset input so re selecting same file triggers change
            e.target.value = "";

            await uploadOnly(file);
        },
        [uploadOnly]
    );

    return (
        <div className={className}>
            <div className="flex items-center gap-2">
                <Input
                    type="file"
                    accept="video/*"
                    disabled={disabled || isUploading}
                    onChange={onFilePicked}
                />
                <Button type="button" disabled={disabled || isUploading}>
                    {isUploading ? "Uploading..." : "Upload"}
                </Button>
            </div>

            {lastUrl ? (
                <div className="mt-2 text-sm break-all">
                    {lastUrl}
                </div>
            ) : null}

            {errorMsg ? (
                <div className="mt-2 text-sm text-red-600">
                    {errorMsg}
                </div>
            ) : null}
        </div>
    );
}