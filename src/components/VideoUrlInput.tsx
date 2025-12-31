'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { VideoUpload } from './VideoUpload';
import { platformOptions } from './constants';

type Platform = (typeof platformOptions)[number]['value'];

export type VideoAnalysisResult = {
    platform: Platform;
    videoUrl: string;
    transcript?: string;
    source?: 'upload' | 'url';
    filename?: string;
};

interface VideoUrlInputProps {
    onAnalysisComplete: (result: VideoAnalysisResult) => void;
}

export function VideoUrlInput({ onAnalysisComplete }: VideoUrlInputProps) {
    const [platform, setPlatform] = useState < Platform > ('tiktok');
    const [mode, setMode] = useState < 'upload' | 'url' > ('upload');
    const [videoUrl, setVideoUrl] = useState('');
    const [error, setError] = useState < string | null > (null);

    const platformLabel = useMemo(() => {
        return platformOptions.find((p) => p.value === platform)?.label ?? 'TikTok';
    }, [platform]);

    useEffect(() => {
        setError(null);
    }, [platform, mode]);

    const handleAnalysisComplete = (payload: { videoUrl: string; filename?: string }) => {
        setError(null);

        const url = (payload.videoUrl || '').trim();
        if (!url) {
            setError('No video URL was provided.');
            return;
        }

        onAnalysisComplete({
            platform,
            videoUrl: url,
            source: mode,
            filename: payload.filename,
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Analyze a video</CardTitle>
            </CardHeader>

            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label>Platform</Label>
                    <Tabs value={platform} onValueChange={(v) => setPlatform(v as Platform)}>
                        <TabsList className="grid w-full grid-cols-3">
                            {platformOptions.map((p) => (
                                <TabsTrigger key={p.value} value={p.value}>
                                    {p.label}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>

                    <div className="text-xs text-muted-foreground">
                        Pick the platform so we format the results for {platformLabel}.
                    </div>
                </div>

                <div className="space-y-3">
                    <VideoUpload
                        mode={mode}
                        currentUrl={videoUrl}
                        onUrlChange={setVideoUrl}
                        onAnalysisComplete={handleAnalysisComplete}
                    />

                    {mode === 'upload' ? (
                        <div className="text-xs text-muted-foreground">
                            Uploads go to your Supabase storage bucket. Make sure the bucket is public or you generate signed URLs.
                        </div>
                    ) : (
                        <div className="text-xs text-muted-foreground">
                            Use a public URL. If the host blocks downloads, analysis will fail.
                        </div>
                    )}
                </div>

                {error ? (
                    <Alert variant="destructive">
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                ) : null}

                <div className="hidden">
                    <Button onClick={() => setMode(mode === 'upload' ? 'url' : 'upload')} />
                </div>
            </CardContent>
        </Card>
    );
}