// src/components/VideoUpload.tsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { uploadVideoFile } from "@/services/storageService";

type VideoUploadProps = {
    projectId: string;
    userId: string;
    onUploaded?: (publicUrl: string, storagePath: string) => void;
};

export default function VideoUpload({ projectId, userId, onUploaded }: VideoUploadProps) {
    const { toast } = useToast();
    const [file, setFile] = useState < File | null > (null);
    const [uploading, setUploading] = useState(false);

    const uploadOnly = async () => {
        if (!file) {
            toast({ title: "No file selected", description: "Pick a video file first.", variant: "destructive" });
            return;
        }

        setUploading(true);
        try {
            const { publicUrl, storagePath } = await uploadVideoFile({
                file,
                projectId,
                userId,
            });

            toast({ title: "Uploaded", description: "Video uploaded successfully." });

            if (typeof onUploaded === "function") {
                onUploaded(publicUrl, storagePath);
            }
        } catch (err: any) {
            console.error(err);
            toast({
                title: "Upload failed",
                description: err?.message || "Upload failed.",
                variant: "destructive",
            });
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="w-full space-y-3">
            <input
                type="file"
                accept="video/*"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-gray-300 file:mr-4 file:rounded-md file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-white/15"
            />

            <Button onClick={uploadOnly} disabled={!file || uploading} className="w-full">
                {uploading ? "Uploading..." : "Upload Video"}
            </Button>
        </div>
    );
}