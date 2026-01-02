// src/services/storageService.ts
import { supabase } from "@/integrations/supabase/client";

function mustEnv(name: string): string {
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

async function xhrUploadWithProgress(args: {
  file: File;
  bucket: string;
  path: string;
  onProgress?: (pct: number) => void;
}): Promise<void> {
  const supabaseUrl = mustEnv("NEXT_PUBLIC_SUPABASE_URL");
  const anonKey = mustEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");

  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData.session?.access_token;

  const url = `${supabaseUrl}/storage/v1/object/${encodeURIComponent(args.bucket)}/${encodePath(args.path)}`;

  const emit = (pct: number) => {
    if (!args.onProgress) return;
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    args.onProgress(clamped);
  };

  // These three make the bar feel alive immediately.
  emit(5);

  // Always move the bar forward while uploading, even if the browser never reports progress.
  // Stop at 95%, then set 100% only after success.
  let fake = 5;
  const fakeTimer = window.setInterval(() => {
    if (!args.onProgress) return;
    if (fake >= 95) return;
    fake += 1;
    emit(fake);
  }, 200);

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url, true);

    xhr.setRequestHeader("apikey", anonKey);
    xhr.setRequestHeader("Authorization", `Bearer ${accessToken || anonKey}`);
    xhr.setRequestHeader("x-upsert", "false");
    if (args.file.type) xhr.setRequestHeader("Content-Type", args.file.type);

    // Real progress when the browser provides it.
    xhr.upload.onprogress = (evt) => {
      if (!evt) return;
      if (!evt.total || evt.total <= 0) return;

      const realPct = (evt.loaded / evt.total) * 100;

      // Keep headroom so it does not hit 100% early.
      const displayPct = Math.min(99, realPct);

      // Only let real progress override the fake if it is ahead.
      if (args.onProgress) {
        const next = Math.max(fake, displayPct);
        fake = next; // keep fake in sync so it does not move backwards
        emit(next);
      }
    };

    xhr.onerror = () => reject(new Error("Upload failed"));
    xhr.onabort = () => reject(new Error("Upload aborted"));

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(`Upload failed (${xhr.status}) ${xhr.responseText || ""}`.trim()));
    };

    xhr.send(args.file);
  }).finally(() => {
    window.clearInterval(fakeTimer);
  });

  emit(100);
}

export function getPublicUrl(path: string, bucket: string = "general"): string {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

export async function deleteFromStorage(path: string, bucket: string = "general") {
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) throw new Error(error.message);
  return true;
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

  if (!onProgress) {
    const res = await uploadVideoFile(file, bucket, folder);
    return res;
  }

  await xhrUploadWithProgress({ file, bucket, path, onProgress });

  return { path, publicUrl: getPublicUrl(path, bucket) };
}
