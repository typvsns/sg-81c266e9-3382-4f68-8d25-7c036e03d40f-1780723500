import React from "react";
import VideoUrlInput from "@/components/VideoUrlInput";

export default function CreatePage() {
    return (
        <div className="min-h-screen bg-gradient-to-b from-[#220043] via-[#2c0052] to-[#14002b]">
            <div className="px-6 pt-16 pb-24">
                <div className="text-center">
                    <h1 className="text-5xl font-bold tracking-tight text-white">
                        <span className="bg-gradient-to-r from-cyan-300 to-purple-300 bg-clip-text text-transparent">
                            Create Your Video
                        </span>
                    </h1>
                    <p className="mt-4 text-white/70 max-w-2xl mx-auto">
                        Paste a YouTube, Instagram, or TikTok URL. Our AI analyzes the content, writes a new viral script, and generates a fresh video in minutes.
                    </p>
                </div>

                <div className="mt-10">
                    <VideoUrlInput
                        defaultBucket="videos"
                        defaultFolder="uploads"
                        onSubmit={(payload) => {
                            // Wire to your API when ready.
                            // Keep this page stable, no runtime assumptions here.
                            console.log("Create payload:", payload);
                        }}
                    />
                </div>
            </div>
        </div>
    );
}