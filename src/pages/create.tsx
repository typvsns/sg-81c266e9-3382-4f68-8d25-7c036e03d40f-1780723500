import React, { useState } from "react";
import VideoUrlInput from "@/components/VideoUrlInput";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function CreatePage() {
  const [status, setStatus] = useState<string>("");

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#120022] via-[#1b0040] to-[#120022]">
      <div className="mx-auto w-full max-w-5xl px-4 py-10">
        <div className="text-center space-y-3 mb-8">
          <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight text-white">
            Create Your Video
          </h1>
          <p className="text-white/80 max-w-2xl mx-auto">
            Paste a YouTube, Instagram, or TikTok URL. Our AI analyzes the content, writes a new
            viral script, and generates a fresh video in minutes.
          </p>
        </div>

        <Card className="bg-white/95">
          <CardHeader>
            <CardTitle>Analyze a video</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <VideoUrlInput
              onUrlSubmit={({ platform, url }) => {
                setStatus(`URL submitted for ${platform}: ${url}`);
              }}
              onFileUploaded={({ platform, url }) => {
                setStatus(`Upload complete for ${platform}. File URL: ${url}`);
              }}
            />

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border p-3">
                <div className="text-sm font-medium">What happens next</div>
                <div className="text-xs text-muted-foreground mt-1">
                  We analyze the source, generate a rewritten script, then build a new edited video.
                </div>
              </div>
              <div className="rounded-lg border p-3">
                <div className="text-sm font-medium">Supported formats</div>
                <div className="text-xs text-muted-foreground mt-1">
                  MP4 is best. Large files can take longer depending on your connection.
                </div>
              </div>
              <div className="rounded-lg border p-3">
                <div className="text-sm font-medium">Storage</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Uploads are stored in Supabase Storage under general/videos.
                </div>
              </div>
            </div>

            {status ? (
              <Alert>
                <AlertDescription>{status}</AlertDescription>
              </Alert>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}