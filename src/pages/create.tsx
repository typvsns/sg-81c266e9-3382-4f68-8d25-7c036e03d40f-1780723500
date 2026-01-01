import React, { useState } from "react";
import Head from "next/head";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { VideoUrlInput, CreateInputPayload } from "@/components/VideoUrlInput";
import LandingNavigation from "@/components/LandingNavigation";

export default function CreatePage() {
    const [payload, setPayload] = useState < CreateInputPayload | null > (null);

    return (
        <>
            <Head>
                <title>Create</title>
            </Head>

            <div className="min-h-screen bg-background">
                <LandingNavigation />

                <main className="mx-auto w-full max-w-5xl px-4 py-8">
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Create</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <VideoUrlInput
                                    bucket="videos"
                                    onSubmit={(p) => setPayload(p)}
                                />
                            </CardContent>
                        </Card>

                        {payload ? (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Current selection</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2 text-sm">
                                    <div>Source type: {payload.sourceType}</div>
                                    <div>Platform: {payload.platform}</div>
                                    <div>Style: {payload.stylePreset}</div>
                                    <div className="break-all">URL: {payload.url}</div>

                                    <Alert>
                                        <AlertDescription>
                                            If images were missing before, this version does not rely on public PNG or SVG files.
                                        </AlertDescription>
                                    </Alert>
                                </CardContent>
                            </Card>
                        ) : null}
                    </div>
                </main>
            </div>
        </>
    );
}