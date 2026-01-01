// src/services/storageService.ts
import { getSupabasePublicClient } from "@/integrations/supabase/client";

export type UploadResult = {
    path: string;
    publicUrl: string;
};

function sanitizeFilename(name: string) {
    return name.replace(/[^\w.\-()]+/g, "_");
}

export async function uploadVideoFileWithProgress(
    bucket: string,
    file: File,
    onProgress?: (percent: number) => void
): Promise<UploadResult> {
    const supabase = getSupabasePublicClient();

    const safeName = sanitizeFilename(file.name || "upload.mp4");
    const ext = safeName.includes(".") ? safeName.split(".").pop() : "mp4";
    const fileName = `${crypto.randomUUID()}.${ext}`;
    const filePath = `uploads/${fileName}`;

    if (onProgress) onProgress(1);

    const { error: uploadError } = await supabase.storage.from(bucket).upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type || "video/mp4",
    });

    if (uploadError) {
        throw new Error(uploadError.message);
    }

    if (onProgress) onProgress(90);

    const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(filePath);

    if (!publicData?.publicUrl) {
        throw new Error("Failed to create public URL for uploaded file.");
    }

    if (onProgress) onProgress(100);

    return {
        path: filePath,
        publicUrl: publicData.publicUrl,
    };
}

// This is the function your VideoUpload.tsx is importing.
export async function uploadVideoToSupabaseStorage(
    bucket: string,
    file: File,
    onProgress?: (percent: number) => void
): Promise<UploadResult> {
    return uploadVideoFileWithProgress(bucket, file, onProgress);
}