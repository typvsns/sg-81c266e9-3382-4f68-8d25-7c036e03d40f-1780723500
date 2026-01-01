import { supabase } from "@/integrations/supabase/client";

export type UploadProgressCallback = (pct: number) => void;

export async function uploadVideoToSupabaseStorage(args: {
    file: File;
    bucket: string;
    folder?: string;
    onProgress?: UploadProgressCallback;
}): Promise<{ path: string; publicUrl: string }> {
    const { file, bucket, folder = "uploads", onProgress } = args;

    // Supabase JS upload does not expose progress events.
    // We still support a callback so the UI can show activity.
    onProgress?.(5);

    const safeName = file.name.replace(/[^\w.\-]+/g, "_");
    const filePath = `${folder}/${Date.now()}_${safeName}`;

    const { data, error } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, { upsert: true });

    if (error || !data?.path) {
        throw new Error(error?.message || "Upload failed.");
    }

    onProgress?.(90);

    const { data: pub } = supabase.storage.from(bucket).getPublicUrl(data.path);
    const publicUrl = pub?.publicUrl;

    if (!publicUrl) {
        throw new Error("Could not create a public URL for the uploaded file.");
    }

    onProgress?.(100);

    return { path: data.path, publicUrl };
}