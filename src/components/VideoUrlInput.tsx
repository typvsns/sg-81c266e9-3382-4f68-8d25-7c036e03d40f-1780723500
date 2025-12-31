"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import VideoUpload from "@/components/VideoUpload";

type VideoUrlInputProps = {
    projectId?: string;
    value?: string;
    onChange?: (url: string) => void;
    disabled?: boolean;
    className?: string;
};

function looksLikeUrl(s: string) {
    try {
        const u = new URL(s);
        return u.protocol === "http:" || u.protocol === "https:";
    } catch {
        return false;
    }
}

export default function VideoUrlInput({
    projectId,
    value,
    onChange,
    disabled,
    className,
}: VideoUrlInputProps) {
    const [localUrl, setLocalUrl] = useState < string > (value || "");
    const [errorMsg, setErrorMsg] = useState < string > ("");

    useEffect(() => {
        if (typeof value === "string" && value !== localUrl) {
            setLocalUrl(value);
        }
    }, [value]);

    const effectiveUrl = useMemo(() => value ?? localUrl, [value, localUrl]);

    const commit = useCallback(
        (url: string) => {
            setErrorMsg("");
            if (url && !looksLikeUrl(url)) {
                setErrorMsg("That does not look like a valid URL.");
                return;
            }

            setLocalUrl(url);
            if (typeof onChange === "function") onChange(url);
        },
        [onChange]
    );

    const onSaveClicked = useCallback(() => {
        commit(localUrl.trim());
    }, [commit, localUrl]);

    const onUploaded = useCallback(
        (publicUrl: string) => {
            commit(publicUrl);
        },
        [commit]
    );

    return (
        <div className={className}>
            <div className="space-y-2">
                <div className="flex items-center gap-2">
                    <Input
                        value={localUrl}
                        placeholder="Paste a video URL"
                        disabled={disabled}
                        onChange={(e) => setLocalUrl(e.target.value)}
                    />
                    <Button type="button" disabled={disabled} onClick={onSaveClicked}>
                        Use URL
                    </Button>
                </div>

                <VideoUpload
                    projectId={projectId}
                    folder="videos"
                    disabled={disabled}
                    onUploaded={onUploaded}
                />

                {effectiveUrl ? (
                    <div className="text-sm break-all">
                        {effectiveUrl}
                    </div>
                ) : null}

                {errorMsg ? (
                    <div className="text-sm text-red-600">
                        {errorMsg}
                    </div>
                ) : null}
            </div>
        </div>
    );
}