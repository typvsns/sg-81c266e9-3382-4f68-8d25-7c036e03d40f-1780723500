// src/services/storageService.ts
import { supabase } from "@/integrations/supabase/client";

function getEnv(name: string): string {
    const v = process.env[name];
    if (!v) throw new Error(`Missing env var ${name}`);
    return v;
}

function encodePath(path: string): string {
    return path
        .split("/")
        .map((seg) => encodeURIComponent(seg))
        .join("/");
}

async function uploadWithXhrProgress(args: {
    file: File;
    bucket: string;
    path: string;
    onProgress?: (pct: number) => void;
}): Promise<void> {
    const supabaseUrl = getEnv("NEXT_PUBLIC_SUPABASE_URL");
    const anonKey = getEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");

    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData.session?.access_token;

    const url = `${supabaseUrl}/storage/v1/object/${encodeURIComponent(args.bucket)}/${encodePath(args.path)}`;

    await new Promise < void> ((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.open("POST", url, true);

        xhr.setRequestHeader("apikey", anonKey);
        xhr.setRequestHeader("Authorization", `Bearer ${accessToken || anonKey}`);
        if (args.file.type) xhr.setRequestHeader("Content-Type", args.file.type);
        xhr.setRequestHeader("x-upsert", "false");

        xhr.upload.onprogress = (evt) => {
            if (!evt.lengthComputable) return;
            const pct = Math.max(1, Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
            if (args.onProgress) args.onProgress(pct);
        };

        xhr.onerror = () => reject(new Error("Upload failed"));
        xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) resolve();
            else reject(new Error(`Upload failed (${xhr.status}) ${xhr.responseText || ""}`.trim()));
        };

        xhr.send(args.file);
    });

    if (args.onProgress) args.onProgress(100);
}

export async function deleteFromStorage(path: string, bucket: string = "general") {
    const { error } = await supabase.storage.from(bucket).remove([path]);
    if (error) throw new Error(error.message);
    return true;
}

export function getPublicUrl(path: string, bucket: string = "general"): string {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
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

    return { path, publicUrl: getPublicUrl(path, bucket) };
}

export async function uploadVideoFileWithProgress(
    file: File,
    bucket: string,
    folder: string,
    onProgress?: (pct: number) => void
): Promise<{ path: string; publicUrl: string }> {
    const ext = file.name.split(".").pop() || "mp4";
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const path = `${folder}/${filename}`;

    if (onProgress) onProgress(1);

    await uploadWithXhrProgress({ file, bucket, path, onProgress });

    return { path, publicUrl: getPublicUrl(path, bucket) };
}
