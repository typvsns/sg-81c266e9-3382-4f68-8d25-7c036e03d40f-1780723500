import { supabase } from "@/integrations/supabase/client";

// Helper to ensure the URL always contains /public/ for accessible files
function ensurePublicUrl(url: string, bucket: string): string {
    if (url.includes("/object/public/")) return url;
    // If the SDK returns a URL missing /public/, we insert it
    return url.replace(`/object/${bucket}/`, `/object/public/${bucket}/`);
}

export async function uploadToStorage(
    file: File,
    bucket: string = "general",
    folder: string = "uploads"
): Promise<{ path: string; publicUrl: string }> {
    const ext = file.name.split(".").pop() || "bin";
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const path = `${folder}/${filename}`;

    const { error } = await supabase.storage.from(bucket).upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type || undefined,
    });

    if (error) {
        throw new Error(error.message);
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    const publicUrl = ensurePublicUrl(data.publicUrl, bucket);
    
    return { path, publicUrl };
}

export async function uploadImageFromUrl(
    imageUrl: string,
    bucket: string = "general",
    folder: string = "images"
): Promise<{ path: string; publicUrl: string }> {
    const res = await fetch(imageUrl);
    if (!res.ok) throw new Error(`Failed to fetch image: ${res.status}`);

    const blob = await res.blob();
    const extFromType = blob.type.split("/").pop() || "png";
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${extFromType}`;
    const path = `${folder}/${filename}`;

    const { error } = await supabase.storage.from(bucket).upload(path, blob, {
        cacheControl: "3600",
        upsert: false,
        contentType: blob.type || undefined,
    });

    if (error) {
        throw new Error(error.message);
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    const publicUrl = ensurePublicUrl(data.publicUrl, bucket);
    
    return { path, publicUrl };
}

export async function deleteFromStorage(path: string, bucket: string = "general") {
    const { error } = await supabase.storage.from(bucket).remove([path]);
    if (error) throw new Error(error.message);
    return true;
}

export function getPublicUrl(path: string, bucket: string = "general"): string {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return ensurePublicUrl(data.publicUrl, bucket);
}

export async function uploadVideoFile(
    file: File,
    bucket: string = "general",
    folder: string = "videos"
): Promise<{ path: string; publicUrl: string }> {
    const ext = file.name.split(".").pop() || "mp4";
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const path = `${folder}/${filename}`;

    const { error } = await supabase.storage.from(bucket).upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type || "video/mp4",
    });

    if (error) {
        throw new Error(error.message);
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    const publicUrl = ensurePublicUrl(data.publicUrl, bucket);

    return { path, publicUrl };
}

export async function uploadVideoFileWithProgress(
    file: File,
    bucket: string = "general",
    folder: string,
    onProgress?: (pct: number) => void
): Promise<{ path: string; publicUrl: string }> {
    if (!onProgress) {
        return uploadVideoFile(file, bucket, folder);
    }

    onProgress(5);

    const ext = file.name.split(".").pop() || "mp4";
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const path = `${folder}/${filename}`;

    onProgress(20);

    const { error } = await supabase.storage.from(bucket).upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type || "video/mp4",
    });

    onProgress(90);

    if (error) {
        throw new Error(error.message);
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    onProgress(100);

    const publicUrl = ensurePublicUrl(data.publicUrl, bucket);

    return { path, publicUrl };
}
