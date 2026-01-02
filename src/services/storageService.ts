// src/services/storageService.ts
import { supabase } from "@/integrations/supabase/client";

// These usually exist in Vite projects.
// If your env var names differ, change them here.
const SUPABASE_URL =
    (import.meta as any).env?.VITE_SUPABASE_URL ||
    (import.meta as any).env?.NEXT_PUBLIC_SUPABASE_URL ||
    (supabase as any)?.supabaseUrl;

const SUPABASE_ANON_KEY =
    (import.meta as any).env?.VITE_SUPABASE_ANON_KEY ||
    (import.meta as any).env?.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    (supabase as any)?.supabaseKey;

function ensureConfig() {
    if (!SUPABASE_URL) throw new Error("Missing SUPABASE_URL env var.");
    if (!SUPABASE_ANON_KEY) throw new Error("Missing SUPABASE_ANON_KEY env var.");
}

export function getPublicUrl(path: string, bucket: string): string {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
}

export async function deleteFromStorage(path: string, bucket: string) {
    const { error } = await supabase.storage.from(bucket).remove([path]);
    if (error) throw new Error(error.message);
    return true;
}

export async function uploadVideoFileWithProgress(
    file: File,
    bucket: string,
    folder: string,
    onProgress?: (pct: number) => void
): Promise<{ path: string; publicUrl: string }> {
    // If no progress callback, fall back to Supabase SDK upload.
    if (!onProgress) {
        return uploadVideoFile(file, bucket, folder);
    }

    ensureConfig();

    const ext = file.name.split(".").pop() || "mp4";
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const path = `${folder}/${filename}`;

    // Get access token if logged in. Otherwise use anon key.
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData?.session?.access_token || SUPABASE_ANON_KEY;

    // Supabase Storage upload endpoint
    const objectUrl = `${SUPABASE_URL}/storage/v1/object/${bucket}/${encodeURI(path)}`;

    onProgress(0);

    const result = await new Promise < { path: string; publicUrl: string } > ((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.open("POST", objectUrl, true);

        xhr.setRequestHeader("apikey", SUPABASE_ANON_KEY);
        xhr.setRequestHeader("Authorization", `Bearer ${token}`);
        xhr.setRequestHeader("x-upsert", "false");
        xhr.setRequestHeader("cache-control", "3600");
        if (file.type) xhr.setRequestHeader("content-type", file.type);

        xhr.upload.onprogress = (e) => {
            if (!e.lengthComputable) return;
            const pct = Math.round((e.loaded / e.total) * 100);
            onProgress(Math.min(99, Math.max(0, pct)));
        };

        xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
                const publicUrl = getPublicUrl(path, bucket);
                onProgress(100);
                resolve({ path, publicUrl });
                return;
            }

            let msg = `Upload failed (${xhr.status})`;
            try {
                const parsed = JSON.parse(xhr.responseText || "{}");
                msg = parsed?.message || parsed?.error || msg;
            } catch {
                if (xhr.responseText) msg = xhr.responseText;
            }
            reject(new Error(msg));
        };

        xhr.onerror = () => reject(new Error("Upload failed. Network error."));
        xhr.onabort = () => reject(new Error("Upload cancelled."));

        xhr.send(file);
    });

    return result;
}

export async function uploadVideoFile(
    file: File,
    bucket: string,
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

    if (error) throw new Error(error.message);

    const publicUrl = getPublicUrl(path, bucket);
    return { path, publicUrl };
}

export async function uploadToStorage(
    file: File | Blob, 
    bucket: string, 
    path?: string,
    contentType?: string
): Promise<{ path: string; publicUrl: string }> {
    const fileName = path || `${Date.now()}-${Math.random().toString(36).substring(7)}`;
    
    const { error } = await supabase.storage.from(bucket).upload(fileName, file, {
        contentType: contentType || (file instanceof File ? file.type : 'application/octet-stream'),
        upsert: false
    });

    if (error) throw error;

    const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(fileName);

    return {
        path: fileName,
        publicUrl
    };
}

export async function uploadImageFromUrl(
    imageUrl: string, 
    bucket: string, 
    folder: string = 'images'
): Promise<{ path: string; publicUrl: string }> {
    try {
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const ext = imageUrl.split('.').pop()?.split(/[?#]/)[0] || 'jpg';
        const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const path = `${folder}/${filename}`;

        return await uploadToStorage(blob, bucket, path, blob.type);
    } catch (error) {
        console.error('Error uploading image from URL:', error);
        throw error;
    }
}
