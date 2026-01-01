import { getSupabasePublicClient } from "@/lib/supabaseClient";

export type UploadResult = {
    bucket: string;
    path: string;
    publicUrl?: string;
};

export async function uploadVideoToSupabaseStorage(params: {
    file: File;
    bucket: string;
    folder?: string;
    onStatus?: (s: string) => void;
}): Promise<UploadResult> {
    const { file, bucket, folder, onStatus } = params;

    const supabase = getSupabasePublicClient();

    const safeName = file.name.replace(/[^\w.\-() ]+/g, "_").replace(/\s+/g, "_");
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const path = `${folder ? folder.replace(/\/+$/g, "") + "/" : ""}${stamp}_${safeName}`;

    onStatus?.("Uploading to storage...");

    const { error } = await supabase.storage.from(bucket).upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type || "application/octet-stream",
    });

    if (error) {
        // Common causes: bucket missing, RLS denies, size limits, CORS, wrong keys.
        throw new Error(error.message);
    }

    // Public URL only works if bucket is public.
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    const publicUrl = data?.publicUrl;

    onStatus?.("Upload complete.");

    return { bucket, path, publicUrl };
}