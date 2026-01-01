// src/services/StorageService.ts
import { getSupabasePublicClient } from "@/integrations/supabase/client";

export type UploadResult = {
    path: string;
    publicUrl: string;
};

function safeExtFromType(type: string) {
    if (type === "video/mp4") return "mp4";
    if (type === "video/quicktime") return "mov";
    if (type === "video/webm") return "webm";
    return "mp4";
}

export async function uploadVideoToSupabaseStorage(args: {
    bucket: string;
    file: File;
    folder?: string;
    fileName?: string;
    upsert?: boolean;
}): Promise<UploadResult> {
    const supabase = getSupabasePublicClient();

    const { bucket, file } = args;
    const folder = (args.folder ?? "uploads").replace(/^\/+|\/+$/g, "");
    const upsert = args.upsert ?? false;

    const ext = safeExtFromType(file.type);
    const baseName =
        (args.fileName ?? `${crypto.randomUUID?.() ?? String(Date.now())}.${ext}`)
            .replace(/[^\w.\-]/g, "_");

    const path = `${folder}/${baseName}`;

    const { error } = await supabase.storage
        .from(bucket)
        .upload(path, file, {
            upsert,
            contentType: file.type || "video/mp4",
            cacheControl: "3600",
        });

    if (error) throw new Error(error.message);

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    const publicUrl = data?.publicUrl || "";

    return { path, publicUrl };
}

export async function removeFromSupabaseStorage(args: {
    bucket: string;
    paths: string[];
}): Promise<void> {
    const supabase = getSupabasePublicClient();
    const { error } = await supabase.storage.from(args.bucket).remove(args.paths);
    if (error) throw new Error(error.message);
}

export function getSupabasePublicUrl(args: { bucket: string; path: string }) {
    const supabase = getSupabasePublicClient();
    const { data } = supabase.storage.from(args.bucket).getPublicUrl(args.path);
    return data?.publicUrl || "";
}