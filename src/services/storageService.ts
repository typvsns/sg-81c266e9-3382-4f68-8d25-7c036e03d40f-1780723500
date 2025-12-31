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
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: "3600",
        upsert: true,
      });

    if (error) {
      console.error("Storage upload error:", error);
      return { url: null, error };
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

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
    // Fetch the image
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.statusText}`);
    }

    const blob = await response.blob();
    
    // Upload to Supabase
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
 * Upload a video file to Supabase Storage under videos/{username}/
 */
export async function uploadVideoFile(
  file: File,
  username: string,
  bucket: string = "general"
): Promise<{ url: string | null; error: Error | null }> {
  try {
    // Generate unique filename with timestamp
    const timestamp = Date.now();
    const fileExtension = file.name.split(".").pop() || "mp4";
    const filename = `${timestamp}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const path = `videos/${username}/${filename}`;

    console.log("📤 Uploading video to:", path);

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) {
      console.error("Storage upload error:", error);
      return { url: null, error };
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    console.log("✅ Video uploaded successfully:", publicUrlData.publicUrl);

    return { url: publicUrlData.publicUrl, error: null };
  } catch (error) {
    console.error("Storage upload exception:", error);
    return { url: null, error: error as Error };
  }
}