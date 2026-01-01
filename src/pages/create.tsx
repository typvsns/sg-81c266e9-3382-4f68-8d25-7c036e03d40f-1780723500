// src/pages/create.tsx
import React, { useState } from "react";
import LandingNavigation from "@/components/LandingNavigation";
import VideoUrlInput from "@/components/VideoUrlInput";
import type { VideoAnalysisResult } from "@/types";

export default function CreatePage() {
    const [analysis, setAnalysis] = useState < VideoAnalysisResult | null > (null);

    return (
        <div className="min-h-screen">
            <LandingNavigation />

            <main className="mx-auto w-full max-w-6xl px-4 py-6">
                <VideoUrlInput onAnalysisComplete={(data) => setAnalysis(data)} />

                {/* Your Create page “extra options” UI lives inside VideoUrlInput and whatever it renders after analysis.
            This wrapper restores the unified header and prevents Create from looking like a standalone blank page. */}
                {analysis ? (
                    <div className="mt-6">
                        {/* If you had additional Create controls here before, reinsert that component here.
                Example:
                <CreateFlow analysis={analysis} />
            */}
                    </div>
                ) : null}
            </main>
        </div>
    );
}