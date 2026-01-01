import { supabase } from "@/integrations/supabase/client";

export function getPublicUrl(path: string, bucket: string = "general"): string {
    if (!supabase) return "";
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
}

export async function uploadVideoFile(
    file: File,
    userId: string,
    bucket: string = "general",
    onProgress?: (pct: number) => void
): Promise<{ url: string | null; path: string | null; error: Error | null }> {
    try {
        if (!supabase) {
            return {
                url: null,
                path: null,
                error: new Error(
                    "Supabase is not configured. Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY."
                ),
            };
        }

        if (!file) return { url: null, path: null, error: new Error("No file provided") };
        if (!userId) return { url: null, path: null, error: new Error("Missing userId") };

        const safeName = file.name
            .toLowerCase()
            .replace(/\s+/g, "-")
            .replace(/[^a-z0-9.\-_]/g, "");

        const path = `videos/${userId}/${Date.now()}_${safeName}`;

        onProgress?.(10);

        const { error } = await supabase.storage.from(bucket).upload(path, file, {
            cacheControl: "3600",
            upsert: true,
            contentType: file.type || "video/mp4",
        });

        if (error) return { url: null, path: null, error: error as unknown as Error };

        onProgress?.(100);

        const url = getPublicUrl(path, bucket);
        return { url, path, error: null };
    } catch (e) {
        return { url: null, path: null, error: e as Error };
    }
}