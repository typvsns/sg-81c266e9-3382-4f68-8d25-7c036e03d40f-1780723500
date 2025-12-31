'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, Link2, Loader2 } from 'lucide-react';
import { uploadVideoFile } from '@/services/storageService';

type UploadMode = 'upload' | 'url';

type AnalysisCompletePayload = {
    videoUrl: string;
    filename?: string;
};

type Props = {
    mode: UploadMode;
    currentUrl: string;
    onUrlChange: (url: string) => void;
    onAnalysisComplete: (payload: AnalysisCompletePayload) => void;
    disabled?: boolean;
    className?: string;
};

export function VideoUpload({
    mode,
    currentUrl,
    onUrlChange,
    onAnalysisComplete,
    disabled = false,
    className = '',
}: Props) {
    const [activeMode, setActiveMode] = useState < UploadMode > (mode);
    const [file, setFile] = useState < File | null > (null);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [error, setError] = useState < string | null > (null);
    const lastProgressRef = useRef < number > (0);

    const isUrlMode = activeMode === 'url';

    const canUpload = useMemo(() => {
        return !!file && !uploading && !disabled;
    }, [file, uploading, disabled]);

    const handleModeChange = useCallback((value: string) => {
        const next = (value === 'upload' ? 'upload' : 'url') as UploadMode;
        setActiveMode(next);
        setError(null);
        setUploadProgress(0);
        lastProgressRef.current = 0;
        if (next === 'url') setFile(null);
    }, []);

    const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0] ?? null;
        setError(null);
        setUploadProgress(0);
        lastProgressRef.current = 0;
        setFile(selected);
    }, []);

    const handleUrlChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            setError(null);
            onUrlChange(e.target.value);
        },
        [onUrlChange]
    );

    const uploadOnly = useCallback(async () => {
        if (!file) return;

        setUploading(true);
        setError(null);
        setUploadProgress(0);
        lastProgressRef.current = 0;

        try {
            const result = await uploadVideoFile(file, undefined, {
                onProgress: (pct) => {
                    const safe = Math.max(0, Math.min(100, Math.round(pct)));
                    if (safe !== lastProgressRef.current) {
                        lastProgressRef.current = safe;
                        setUploadProgress(safe);
                    }
                },
            });

            if (!result?.publicUrl) {
                throw new Error('Upload completed but no public URL was returned.');
            }

            setUploadProgress(100);
            onUrlChange(result.publicUrl);
            onAnalysisComplete({ videoUrl: result.publicUrl, filename: file.name });
        } catch (err: any) {
            const msg =
                typeof err?.message === 'string'
                    ? err.message
                    : 'Upload failed. Check your connection and try again.';
            setError(msg);
            setUploadProgress(0);
        } finally {
            setUploading(false);
        }
    }, [file, onAnalysisComplete, onUrlChange]);

    const submitUrl = useCallback(() => {
        const url = (currentUrl || '').trim();
        if (!url) {
            setError('Paste a video URL first.');
            return;
        }
        setError(null);
        onAnalysisComplete({ videoUrl: url });
    }, [currentUrl, onAnalysisComplete]);

    return (
        <div className={className}>
            <Tabs value={activeMode} onValueChange={handleModeChange}>
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="upload" disabled={disabled}>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload
                    </TabsTrigger>
                    <TabsTrigger value="url" disabled={disabled}>
                        <Link2 className="mr-2 h-4 w-4" />
                        URL
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="upload" className="mt-4 space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="video-file">Video file</Label>
                        <Input
                            id="video-file"
                            type="file"
                            accept="video/*"
                            onChange={handleFileChange}
                            disabled={disabled || uploading}
                        />
                        {file ? (
                            <div className="text-sm text-muted-foreground">Selected: {file.name}</div>
                        ) : null}
                    </div>

                    {uploading || uploadProgress > 0 ? (
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                                <span>Upload progress</span>
                                <span>{uploadProgress}%</span>
                            </div>
                            <Progress value={uploadProgress} />
                        </div>
                    ) : null}

                    {error ? (
                        <Alert variant="destructive">
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    ) : null}

                    <Button onClick={uploadOnly} disabled={!canUpload} className="w-full">
                        {uploading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Uploading
                            </>
                        ) : (
                            <>
                                <Upload className="mr-2 h-4 w-4" />
                                Upload and continue
                            </>
                        )}
                    </Button>

                    <div className="text-xs text-muted-foreground">
                        If the progress stalls at a fixed percent, refresh and try again. Large videos upload faster on a wired connection.
                    </div>
                </TabsContent>

                <TabsContent value="url" className="mt-4 space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="video-url">Video URL</Label>
                        <Input
                            id="video-url"
                            placeholder="Paste a direct MP4 link or a public URL"
                            value={currentUrl}
                            onChange={handleUrlChange}
                            disabled={disabled}
                        />
                    </div>

                    {error ? (
                        <Alert variant="destructive">
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    ) : null}

                    <Button onClick={submitUrl} disabled={disabled} className="w-full">
                        Use this URL
                    </Button>
                </TabsContent>
            </Tabs>
        </div>
    );
}