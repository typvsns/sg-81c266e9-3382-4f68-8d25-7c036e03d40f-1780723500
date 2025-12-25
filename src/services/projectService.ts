import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { VideoProject, StyleOptions, CaptionStyle, ImageStyle, VoiceoverStyle, MusicStyle, CaptionPosition, CaptionSize, Scene } from "@/types";
import { v4 as uuidv4 } from "uuid";

type VideoProjectRow = Database["public"]["Tables"]["video_projects"]["Row"];
type VideoProjectUpdate = Database["public"]["Tables"]["video_projects"]["Update"];
type Json = Database["public"]["Tables"]["video_projects"]["Insert"]["metadata"];

// Interface for the JSON stored in caption_style column
interface CaptionConfig {
  style: CaptionStyle;
  position: CaptionPosition;
  size: CaptionSize;
}

// Helper to safely cast JSON to CaptionConfig
function castToCaptionConfig(json: unknown): CaptionConfig {
  const defaultConfig: CaptionConfig = {
    style: "modern",
    position: "bottom",
    size: "medium",
  };
  
  if (!json || typeof json !== "object") return defaultConfig;
  return json as CaptionConfig;
}

// Convert database row to VideoProject type
function rowToProject(row: VideoProjectRow): VideoProject {
  // Extract caption settings from JSON column
  const captionConfig = row.caption_style ? castToCaptionConfig(row.caption_style) : undefined;
  
  return {
    id: row.id,
    url: row.source_url,
    platform: row.platform as "youtube" | "instagram" | "tiktok",
    status: row.status as VideoProject["status"],
    
    // Analysis data
    original_script: row.original_script || undefined,
    generated_script: row.generated_script || undefined,
    metadata: (row.metadata as Record<string, any>) || undefined,
    
    // Style settings
    image_style: (row.image_style as ImageStyle) || undefined,
    voiceover_style: (row.voiceover_style as VoiceoverStyle) || undefined,
    music_style: (row.music as MusicStyle) || undefined,
    
    // Flatten caption settings for frontend use
    caption_style: captionConfig?.style,
    caption_position: captionConfig?.position,
    caption_size: captionConfig?.size,
    
    // Generation status
    progress: row.progress || 0,
    generation_job_id: row.generation_job_id || undefined,
    output_url: row.output_url || undefined,
    
    // Metadata
    user_id: row.user_id || undefined,
    created_at: row.created_at,
    updated_at: row.updated_at || undefined
  };
}

export async function createProject(
  url: string,
  platform: string
): Promise<VideoProject> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { data, error } = await supabase
      .from("video_projects")
      .insert({
        source_url: url,
        platform,
        user_id: user?.id,
        status: "analyzing"
      })
      .select()
      .single();

    if (error) throw error;
    if (!data) throw new Error("Failed to create project");

    return rowToProject(data);
  } catch (err) {
    console.error("Error creating project:", err);
    throw new Error(`Failed to create project: ${err instanceof Error ? err.message : "Unknown error"}`);
  }
}

export async function updateProjectAnalysis(
  projectId: string,
  originalScript: string,
  generatedScript: string,
  metadata: Record<string, unknown>
): Promise<VideoProject> {
  const update: VideoProjectUpdate = {
    original_script: originalScript,
    generated_script: generatedScript,
    metadata: metadata as unknown as Json,
    status: "analyzed",
  };

  // Perform update without selecting
  const { error: updateError } = await supabase
    .from("video_projects")
    .update(update)
    .eq("id", projectId);

  if (updateError) throw updateError;

  // Fetch updated project separately using maybeSingle to handle RLS gracefully
  const { data, error: selectError } = await supabase
    .from("video_projects")
    .select("*")
    .eq("id", projectId)
    .maybeSingle();

  if (selectError) throw selectError;
  if (!data) throw new Error("Project not found after update - check RLS policies");

  return rowToProject(data);
}

export async function updateProjectScript(projectId: string, script: string): Promise<VideoProject> {
  // Perform update without selecting
  const { error: updateError } = await supabase
    .from("video_projects")
    .update({ generated_script: script })
    .eq("id", projectId);

  if (updateError) throw updateError;

  // Fetch updated project separately using maybeSingle to handle RLS gracefully
  const { data, error: selectError } = await supabase
    .from("video_projects")
    .select("*")
    .eq("id", projectId)
    .maybeSingle();

  if (selectError) throw selectError;
  if (!data) throw new Error("Project not found after update - check RLS policies");

  return rowToProject(data);
}

export async function updateProjectStyles(projectId: string, styles: StyleOptions) {
  // Pack caption settings into the JSON object expected by the DB
  const captionConfig: CaptionConfig = {
    style: styles.captionStyle,
    position: styles.captionPosition,
    size: styles.captionSize
  };

  const { error } = await supabase
    .from("video_projects")
    .update({
      image_style: styles.imageStyle,
      voiceover_style: styles.voiceoverStyle,
      music: styles.music,
      caption_style: captionConfig as any,
      aspect_ratio: styles.aspectRatio,
      status: "analyzed"
    })
    .eq("id", projectId);

  if (error) throw error;
}

export async function updateProjectStatus(
  projectId: string,
  status: string,
  generationId?: string | null,
  statusMessage?: string
): Promise<void> {
  const updates: any = {
    status,
  };

  if (generationId) {
    updates.generation_job_id = generationId;
  }

  // Only update error_message if it's an error status
  if (status === "error" && statusMessage) {
    updates.error_message = statusMessage;
  }

  const { error } = await supabase
    .from("video_projects")
    .update(updates)
    .eq("id", projectId);

  if (error) {
    console.error("Error updating project status:", error);
    throw error;
  }
}

export async function updateProject(
  projectId: string,
  updates: Partial<VideoProjectUpdate>
): Promise<VideoProject> {
  const maxRetries = 3;
  const retryDelay = 1000; // 1 second

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      // Perform update WITHOUT selecting - this prevents the 406 error
      const { error: updateError } = await supabase
        .from("video_projects")
        .update(updates)
        .eq("id", projectId);

      if (updateError) {
        // If it's a timeout and we have retries left, retry
        if ((updateError.message.includes("timeout") || updateError.code === '57014') && attempt < maxRetries) {
          console.warn(`Attempt ${attempt} failed with timeout, retrying...`);
          await new Promise(resolve => setTimeout(resolve, retryDelay * attempt));
          continue;
        }
        throw updateError;
      }

      // Now fetch the updated project in a completely separate query
      // Use maybeSingle() instead of single() to handle RLS policies gracefully
      const { data, error: selectError } = await supabase
        .from("video_projects")
        .select("*")
        .eq("id", projectId)
        .maybeSingle();

      if (selectError) throw selectError;
      if (!data) {
        throw new Error("Project not found after update - this may be due to RLS policies blocking the SELECT");
      }

      return rowToProject(data);
    } catch (err) {
      if (attempt === maxRetries) {
        console.error("Failed to update project after retries:", err);
        throw new Error(`Failed to update project: ${err instanceof Error ? err.message : "Unknown error"}`);
      }
      await new Promise(resolve => setTimeout(resolve, retryDelay * attempt));
    }
  }
  throw new Error("Failed to update project after all retries");
}

export async function getProject(
  projectId: string
): Promise<VideoProject> {
  try {
    const { data, error } = await supabase
      .from("video_projects")
      .select("*")
      .eq("id", projectId)
      .maybeSingle();

    if (error) throw error;
    if (!data) throw new Error("Project not found");

    return rowToProject(data);
  } catch (err) {
    console.error("Error fetching project:", err);
    throw new Error(`Failed to fetch project: ${err instanceof Error ? err.message : "Unknown error"}`);
  }
}

export async function getProjects(): Promise<VideoProject[]> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return [];
    }

    const { data, error } = await supabase
      .from("video_projects")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return (data || []).map(rowToProject);
  } catch (err) {
    console.error("Error fetching projects:", err);
    throw new Error(`Failed to fetch projects: ${err instanceof Error ? err.message : "Unknown error"}`);
  }
}

// Alias for backward compatibility
export const listUserProjects = getProjects;

export async function deleteProject(projectId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from("video_projects")
      .delete()
      .eq("id", projectId);

    if (error) throw error;
  } catch (err) {
    console.error("Error deleting project:", err);
    throw new Error(`Failed to delete project: ${err instanceof Error ? err.message : "Unknown error"}`);
  }
}

export async function duplicateProject(projectId: string): Promise<VideoProject> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error("User not authenticated");
    }

    // Get the original project
    const { data: originalProject, error: fetchError } = await supabase
      .from("video_projects")
      .select("*")
      .eq("id", projectId)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!originalProject) throw new Error("Project not found");

    // Create a duplicate with a new ID
    const { data: duplicateData, error: createError } = await supabase
      .from("video_projects")
      .insert({
        source_url: originalProject.source_url,
        platform: originalProject.platform,
        user_id: user.id,
        status: originalProject.status,
        original_script: originalProject.original_script,
        generated_script: originalProject.generated_script,
        metadata: originalProject.metadata,
        image_style: originalProject.image_style,
        voiceover_style: originalProject.voiceover_style,
        music: originalProject.music,
        caption_style: originalProject.caption_style,
        aspect_ratio: originalProject.aspect_ratio,
        progress: 0,
      })
      .select()
      .single();

    if (createError) throw createError;
    if (!duplicateData) throw new Error("Failed to duplicate project");

    return rowToProject(duplicateData);
  } catch (err) {
    console.error("Error duplicating project:", err);
    throw new Error(`Failed to duplicate project: ${err instanceof Error ? err.message : "Unknown error"}`);
  }
}

export async function saveProject(
  userId: string,
  videoUrl: string,
  originalScript: string,
  scenes: Scene[],
  metadata?: Record<string, unknown>
) {
  try {
  } catch (error: unknown) {
    console.error("Error saving project:", error);
    throw error;
  }
}

export async function updateProjectGeneration(
  projectId: string,
  updates: Record<string, unknown>
) {
  try {
  } catch (error: unknown) {
    console.error("Error updating project generation:", error);
    throw error;
  }
}