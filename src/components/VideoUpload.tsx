import React, { useMemo, useRef, useState } from "react";
import { uploadVideoFile } from "@/services/storageService";
import { supabase, getSupabaseConfigStatus } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";

type Props = {
    disabled?: boolean;
    bucket?: string;
    onUploaded?: (args: { url: string; path: string }) => void;
};

export function VideoUpload({ disabled, bucket = "general", onUploaded }: Props) {
    const inputRef = useRef < HTMLInputElement | null > (null);
    const [file, setFile] = useState < File | null > (null);
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState < number > (0);
    const [error, setError] = useState < string > ("");

    const fileLabel = useMemo(() => (file ? file.name : "No file chosen"), [file]);
    const configStatus = getSupabaseConfigStatus();

    async function pickFile() {
        inputRef.current?.click();
    }

    async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        setError("");
        const f = e.target.files?.[0] ?? null;
        setFile(f);
        setProgress(0);
    }

    async function doUpload() {
        setError("");

        if (!configStatus.ok) {
            setError(configStatus.message);
            return;
        }

        if (!file) {
            setError("Pick a video file first.");
            return;
        }

        if (!supabase) {
            setError(configStatus.message);
            return;
        }

        setBusy(true);
        setProgress(10);

        try {
            const { data, error: authErr } = await supabase.auth.getUser();
            if (authErr) {
                setError(authErr.message || "Auth error.");
                setBusy(false);
                return;
            }

            const userId = data.user?.id;
            if (!userId) {
                setError("You are not signed in.");
                setBusy(false);
                return;
            }

            const res = await uploadVideoFile(file, userId, bucket, (pct) => setProgress(pct));

            if (res.error) {
                setError(res.error.message || "Upload failed.");
                setBusy(false);
                return;
            }

            if (!res.url || !res.path) {
                setError("Upload finished but no URL was returned.");
                setBusy(false);
                return;
            }

            setProgress(100);

            if (typeof onUploaded === "function") {
                onUploaded({ url: res.url, path: res.path });
            }

            setBusy(false);
        } catch (e) {
            setError((e as Error).message || "Upload failed.");
            setBusy(false);
        }
    }

    return (
        <div className="space-y-3">
            {!configStatus.ok ? (
                <Alert variant="destructive">
                    <AlertDescription>{configStatus.message}</AlertDescription>
                </Alert>
            ) : null}

            <input
                ref={inputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={onFileChange}
            />

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <Button type="button" variant="secondary" onClick={pickFile} disabled={disabled || busy}>
                    Choose File
                </Button>
                <div className="text-sm text-muted-foreground truncate">{fileLabel}</div>
            </div>

            <Button
                type="button"
                onClick={doUpload}
                disabled={disabled || busy || !file || !configStatus.ok}
                className="w-full"
            >
                {busy ? "Uploading..." : "Upload Video"}
            </Button>

            {busy ? <Progress value={progress} /> : progress === 100 ? <Progress value={100} /> : null}

            {error ? (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            ) : null}
        </div>
    );
}