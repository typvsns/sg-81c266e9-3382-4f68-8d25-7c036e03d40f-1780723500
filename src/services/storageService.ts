// src/services/storageService.ts
import { supabase } from "@/integrations/supabase/client";

/**
 * Upload a file to Supabase Storage
 */
export async function uploadToStorage(
    file: File | Blob,
    path: string,
    bucket: string = "general"
): Promise<{ url: string | null; error: Error | null }> {
    try {
        const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
            cacheControl: "3600",
            upsert: true,
        });

        if (error) {
            console.error("Storage upload error:", error);
            return { url: null, error };
        }

        const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(data.path);
        return { url: publicUrlData.publicUrl, error: null };
    } catch (error) {
        console.error("Storage upload exception:", error);
        return { url: null, error: error as Error };
    }
}

/**
 * Upload an image from URL to Supabase Storage
 */
export async function uploadImageFromUrl(
    imageUrl: string,
    filename: string,
    bucket: string = "general"
): Promise<{ url: string | null; error: Error | null }> {
    try {
        const response = await fetch(imageUrl);
        if (!response.ok) throw new Error(`Failed to fetch image: ${response.statusText}`);

        const blob = await response.blob();
        return await uploadToStorage(blob, filename, bucket);
    } catch (error) {
        console.error("Upload from URL error:", error);
        return { url: null, error: error as Error };
    }
}

/**
 * Delete a file from Supabase Storage
 */
export async function deleteFromStorage(
    path: string,
    bucket: string = "general"
): Promise<{ success: boolean; error: Error | null }> {
    try {
        const { error } = await supabase.storage.from(bucket).remove([path]);

        if (error) {
            console.error("Storage delete error:", error);
            return { success: false, error };
        }

        return { success: true, error: null };
    } catch (error) {
        console.error("Storage delete exception:", error);
        return { success: false, error: error as Error };
    }
}

/**
 * Get public URL for a file in Supabase Storage
 */
export function getPublicUrl(path: string, bucket: string = "general"): string {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
}

/**
 * Upload a video file to Supabase Storage under videos/{username}/ using the Supabase SDK
 */
export async function uploadVideoFile(
    file: File,
    username: string,
    bucket: string = "general"
): Promise<{ url: string | null; error: Error | null }> {
    try {
        const timestamp = Date.now();
        const filename = `${timestamp}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        const path = `videos/${username}/${filename}`;

        console.log("📤 Uploading video to:", path);

        const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
            cacheControl: "3600",
            upsert: false,
        });

        if (error) {
            console.error("Storage upload error:", error);
            return { url: null, error };
        }

        const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(data.path);
        console.log("✅ Video uploaded successfully:", publicUrlData.publicUrl);

        return { url: publicUrlData.publicUrl, error: null };
    } catch (error) {
        console.error("Storage upload exception:", error);
        return { url: null, error: error as Error };
    }
}

/**
 * Upload a video file with REAL progress using XHR.
 * This avoids fetch limitations and lets us show accurate progress and better errors.
 */
export async function uploadVideoFileWithProgress(
    file: File,
    userId: string,
    bucket: string = "general",
    onProgress?: (percent: number, loaded: number, total: number) => void
): Promise<{ url: string | null; error: Error | null; path?: string }> {
    try {
        const timestamp = Date.now();
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const filename = `${timestamp}_${safeName}`;
        const objectPath = `videos/${userId}/${filename}`;

        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;

        const accessToken = sessionData.session?.access_token;
        if (!accessToken) throw new Error("Missing auth session. Please sign in again.");

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

        if (!supabaseUrl) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");
        if (!anonKey) throw new Error("Missing NEXT_PUBLIC_SUPABASE_ANON_KEY");

        const uploadUrl = `${supabaseUrl}/storage/v1/object/${bucket}/${objectPath}`;

        console.log("📤 XHR uploading video to:", objectPath);

        const result = await new Promise < { ok: boolean; status: number; text: string } > ((resolve, reject) => {
            const xhr = new XMLHttpRequest();

            xhr.open("POST", uploadUrl, true);

            xhr.setRequestHeader("Authorization", `Bearer ${accessToken}`);
            xhr.setRequestHeader("apikey", anonKey);
            xhr.setRequestHeader("x-upsert", "false");
            xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");

            xhr.timeout = 10 * 60 * 1000;

            xhr.upload.onprogress = (e) => {
                if (!e.lengthComputable) return;
                const pct = Math.min(99, Math.round((e.loaded / e.total) * 100));
                onProgress?.(pct, e.loaded, e.total);
            };

            xhr.onerror = () => reject(new Error("Network error during upload. Connection dropped."));
            xhr.ontimeout = () => reject(new Error("Upload timed out. Try again on a stronger connection."));
            xhr.onload = () => {
                resolve({
                    ok: xhr.status >= 200 && xhr.status < 300,
                    status: xhr.status,
                    text: xhr.responseText || "",
                });
            };

            xhr.send(file);
        });

        if (!result.ok) {
            let msg = `Upload failed (HTTP ${result.status})`;
            if (result.text) msg += `: ${result.text.slice(0, 500)}`;
            throw new Error(msg);
        }

        const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(objectPath);
        console.log("✅ Video uploaded successfully:", publicUrlData.publicUrl);

        return { url: publicUrlData.publicUrl, error: null, path: objectPath };
    } catch (error) {
        console.error("XHR Storage upload exception:", error);
        return { url: null, error: error as Error };
    }
}