import { getSupabaseEnv, supabase } from "@/integrations/supabase/client";

type UploadResult = {
    bucket: string;
    path: string;
    publicUrl?: string;
};

function sanitizeFilename(name: string) {
    return name.replace(/[^\w.\-]+/g, "_");
}

function makeObjectPath(originalName: string) {
    const safe = sanitizeFilename(originalName || "upload.bin");
    const stamp = new Date().toISOString().replace(/[:.]/g, "");
    const rand = Math.random().toString(36).slice(2, 10);
    return `uploads/${stamp}_${rand}_${safe}`;
}

export function getPublicUrl(bucket: string, path: string) {
    const { SUPABASE_URL } = getSupabaseEnv();
    return `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;
}

/*
  Uses XHR to support real upload progress (fixes “stuck at 10%” fake progress).
  This hits Supabase Storage directly.
*/
export async function uploadVideoToSupabaseStorage(
    bucket: string,
    file: File,
    onProgress?: (pct: number) => void
): Promise<UploadResult> {
    const { SUPABASE_URL, SUPABASE_ANON_KEY } = getSupabaseEnv();
    const path = makeObjectPath(file.name);

    const url = `${SUPABASE_URL}/storage/v1/object/${bucket}/${path}`;

    await new Promise < void> ((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", url, true);

        xhr.setRequestHeader("Authorization", `Bearer ${SUPABASE_ANON_KEY}`);
        xhr.setRequestHeader("apikey", SUPABASE_ANON_KEY);
        xhr.setRequestHeader("x-upsert", "true");
        if (file.type) xhr.setRequestHeader("Content-Type", file.type);

        xhr.upload.onprogress = (e) => {
            if (!onProgress) return;
            if (!e.lengthComputable) return;
            const pct = Math.round((e.loaded / e.total) * 100);
            onProgress(Math.max(0, Math.min(100, pct)));
        };

        xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) resolve();
            else {
                reject(
                    new Error(
                        `Upload failed (${xhr.status}). ${xhr.responseText || "No response body"}`
                    )
                );
            }
        };

        xhr.onerror = () => reject(new Error("Upload failed (network error)."));
        xhr.send(file);
    });

    return {
        bucket,
        path,
        publicUrl: getPublicUrl(bucket, path),
    };
}

/* Backward compatible name used in some components */
export async function uploadVideoFile(
    bucket: string,
    file: File,
    onProgress?: (pct: number) => void
) {
    return uploadVideoToSupabaseStorage(bucket, file, onProgress);
}

/* Optional helper if your bucket is private */
export async function createSignedUrl(bucket: string, path: string, expiresInSeconds = 3600) {
    const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresInSeconds);
    if (error) throw error;
    return data.signedUrl;
}