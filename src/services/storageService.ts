// src/services/StorageService.ts
import { supabase } from "@/integrations/supabase/client";

export type StorageUploadResult = {
    url: string | null;
    path: string | null;
    error: Error | null;
};

function buildSafeFilename(originalName: string) {
    const ext = originalName.includes(".") ? originalName.split(".").pop() : "";
    const base = originalName.replace(/\.[^/.]+$/, "");
    const safeBase = base
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "")
        .slice(0, 60);

    const safeExt = (ext || "mp4").toLowerCase().replace(/[^a-z0-9]+/g, "");
    return { safeBase: safeBase || "video", safeExt };
}

export async function uploadVideoToSupabaseStorage(
    file: File,
    bucket: string,
    userFolder: string
): Promise<StorageUploadResult> {
    try {
        if (!file) return { url: null, path: null, error: new Error("No file provided") };
        if (!bucket) return { url: null, path: null, error: new Error("No bucket provided") };
        if (!userFolder) return { url: null, path: null, error: new Error("No user folder provided") };

        const { safeBase, safeExt } = buildSafeFilename(file.name);
        const unique = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
        const path = `${userFolder}/${safeBase}-${unique}.${safeExt}`;

        const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file, {
            upsert: false,
            contentType: file.type || undefined,
            cacheControl: "3600",
        });

        if (uploadError) return { url: null, path: null, error: uploadError };

        const { data } = supabase.storage.from(bucket).getPublicUrl(path);
        const url = data?.publicUrl || null;

        return { url, path, error: null };
    } catch (e) {
        const err = e instanceof Error ? e : new Error("Upload failed");
        return { url: null, path: null, error: err };
    }
}

/*
  Compatibility export.
  Your uploaded VideoUpload.tsx uses uploadVideoFile.  [oai_citation:0‡videoupload.txt](sediment://file_000000007a98722f9721189753059479)
  This keeps both names working.
*/
export async function uploadVideoFile(file: File, username: string) {
    return uploadVideoToSupabaseStorage(file, "videos", username);
}