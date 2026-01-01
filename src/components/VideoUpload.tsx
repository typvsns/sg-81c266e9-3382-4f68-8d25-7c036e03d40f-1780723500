import React, { useMemo, useRef, useState } from "react";
import { uploadVideoToSupabaseStorage } from "@/services/StorageService";

type Props = {
    bucket: string;
    disabled?: boolean;
    onUploaded?: (info: { bucket: string; path: string; publicUrl?: string }) => void;
};

export function VideoUpload({ bucket, disabled, onUploaded }: Props) {
    const inputRef = useRef < HTMLInputElement | null > (null);
    const [progress, setProgress] = useState < number > (0);
    const [isUploading, setIsUploading] = useState(false);
    const [fileName, setFileName] = useState < string > ("No file chosen");
    const [error, setError] = useState < string > ("");

    const canUpload = useMemo(() => !disabled && !isUploading, [disabled, isUploading]);

    async function handlePickFile(e: React.ChangeEvent<HTMLInputElement>) {
        setError("");
        const file = e.target.files?.[0];
        if (!file) return;
        setFileName(file.name);
    }

    async function handleUpload() {
        setError("");
        const file = inputRef.current?.files?.[0];
        if (!file) {
            setError("Pick a video file first.");
            return;
        }

        setIsUploading(true);
        setProgress(0);

        try {
            const res = await uploadVideoToSupabaseStorage(bucket, file, (pct) => setProgress(pct));
            setProgress(100);
            onUploaded?.(res);
        } catch (e: any) {
            setError(e?.message || "Upload failed.");
        } finally {
            setIsUploading(false);
        }
    }

    return (
        <div className="w-full">
            <div className="flex items-center gap-3">
                <input
                    ref={inputRef}
                    type="file"
                    accept="video/*"
                    disabled={!canUpload}
                    onChange={handlePickFile}
                    className="hidden"
                />

                <button
                    type="button"
                    disabled={!canUpload}
                    onClick={() => inputRef.current?.click()}
                    className="px-4 py-2 rounded-md bg-white/10 hover:bg-white/15 text-white border border-white/15"
                >
                    Choose File
                </button>

                <div className="text-white/70 text-sm truncate">{fileName}</div>
            </div>

            <button
                type="button"
                disabled={!canUpload}
                onClick={handleUpload}
                className="mt-3 w-full px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50"
            >
                {isUploading ? "Uploading..." : "Upload Video"}
            </button>

            <div className="mt-3">
                <div className="h-2 w-full bg-white/10 rounded">
                    <div
                        className="h-2 bg-indigo-500 rounded"
                        style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
                    />
                </div>
                <div className="mt-1 text-xs text-white/60">{progress}%</div>
            </div>

            {!!error && <div className="mt-2 text-sm text-red-300">{error}</div>}

            <div className="mt-4 text-xs text-white/50">
                Uploads go to your Supabase storage bucket. Make sure the bucket is public or you generate
                signed URLs.
            </div>
        </div>
    );
}