import React, { useMemo, useRef, useState } from "react";
import { uploadVideoToSupabaseStorage } from "@/services/StorageService";

type Props = {
    bucket: string;
    folder?: string;
    onUploaded?: (r: { bucket: string; path: string; publicUrl?: string }) => void;
};

const MAX_BYTES = 500 * 1024 * 1024;

function formatBytes(bytes: number) {
    const mb = bytes / (1024 * 1024);
    if (mb < 1024) return `${mb.toFixed(1)} MB`;
    const gb = mb / 1024;
    return `${gb.toFixed(2)} GB`;
}

export default function VideoUpload({ bucket, folder, onUploaded }: Props) {
    const inputRef = useRef < HTMLInputElement | null > (null);
    const [file, setFile] = useState < File | null > (null);
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState < string > ("");
    const [error, setError] = useState < string > ("");

    const fileMeta = useMemo(() => {
        if (!file) return null;
        return { name: file.name, size: file.size, type: file.type };
    }, [file]);

    function pickFile() {
        setError("");
        inputRef.current?.click();
    }

    function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        setError("");
        const f = e.target.files?.[0] || null;
        if (!f) {
            setFile(null);
            return;
        }

        if (f.size > MAX_BYTES) {
            setFile(null);
            setError(`File too large. Max is ${formatBytes(MAX_BYTES)}.`);
            return;
        }

        setFile(f);
    }

    function clearFile() {
        setFile(null);
        setStatus("");
        setError("");
        if (inputRef.current) inputRef.current.value = "";
    }

    async function doUpload() {
        if (!file) {
            setError("Choose a file first.");
            return;
        }

        setBusy(true);
        setError("");
        setStatus("Starting upload...");

        try {
            // Supabase Storage upload has no real progress in the browser.
            // The old “stuck at 10%” happens when UI shows fake progress.
            // So we show status text instead of a fake percent.
            const res = await uploadVideoToSupabaseStorage({
                file,
                bucket,
                folder,
                onStatus: (s) => setStatus(s),
            });

            onUploaded?.(res);
            setStatus("Upload complete.");
        } catch (err: any) {
            setError(err?.message || "Upload failed.");
            setStatus("");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="w-full">
            <input
                ref={inputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={onFileChange}
            />

            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={pickFile}
                    className="px-3 py-2 rounded-md bg-white/10 text-white text-sm hover:bg-white/15"
                    disabled={busy}
                >
                    Choose File
                </button>

                <div className="flex-1 min-w-0 text-sm text-white/80">
                    {fileMeta ? (
                        <div className="flex items-center gap-2 min-w-0">
                            <span className="truncate">{fileMeta.name}</span>
                            <span className="text-white/50 whitespace-nowrap">
                                {formatBytes(fileMeta.size)}
                            </span>
                            <button
                                type="button"
                                onClick={clearFile}
                                className="ml-auto text-white/50 hover:text-white"
                                disabled={busy}
                            >
                                Remove
                            </button>
                        </div>
                    ) : (
                        <span className="text-white/50">No file chosen</span>
                    )}
                </div>
            </div>

            <div className="mt-3">
                <button
                    type="button"
                    onClick={doUpload}
                    disabled={busy || !file}
                    className="w-full py-2.5 rounded-md bg-indigo-600 text-white text-sm hover:bg-indigo-500 disabled:opacity-50 disabled:hover:bg-indigo-600"
                >
                    {busy ? "Uploading..." : "Upload Video"}
                </button>

                {status ? <div className="mt-2 text-xs text-white/60">{status}</div> : null}
                {error ? <div className="mt-2 text-xs text-red-300">{error}</div> : null}

                <div className="mt-2 text-xs text-white/40">
                    MP4, MOV, AVI, WEBM. Max 500MB.
                </div>
            </div>
        </div>
    );
}