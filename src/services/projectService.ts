import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { VideoProject, StyleOptions, CaptionStyle, ImageStyle, VoiceoverStyle, MusicStyle, CaptionPosition, CaptionSize } from "@/types";

type VideoProjectRow = Database["public"]["Tables"]["video_projects"]["Row"];
type VideoProjectInsert = Database["public"]["Tables"]["video_projects"]["Insert"];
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

export async function createProject(url: string, platform: "youtube" | "instagram" | "tiktok"): Promise<VideoProject> {
  const { data: { user } } = await supabase.auth.getUser();
  
  const insert: VideoProjectInsert = {
    user_id: user?.id || null,
    source_url: url,
    platform,
    status: "draft",
    aspect_ratio: "9:16", // Default to vertical video format (most common for social media)
  };

  const { data, error } = await supabase
    .from("video_projects")
    .insert(insert)
    .select()
    .single();

  if (error) throw error;
  return rowToProject(data);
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

  const { data, error } = await supabase
    .from("video_projects")
    .update(update)
    .eq("id", projectId)
    .select()
    .single();

  if (error) throw error;
  return rowToProject(data);
}

export async function updateProjectScript(projectId: string, script: string): Promise<VideoProject> {
  const { data, error } = await supabase
    .from("video_projects")
    .update({ generated_script: script })
    .eq("id", projectId)
    .select()
    .single();

  if (error) throw error;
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
  // We don't have a status_message column for normal updates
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

export async function getProject(projectId: string): Promise<VideoProject | null> {
  const { data, error } = await supabase
    .from("video_projects")
    .select("*")
    .eq("id", projectId)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null; // Not found
    throw error;
  }

  return rowToProject(data);
}

export async function listUserProjects(): Promise<VideoProject[]> {
  const { data: { user } } = await supabase.auth.getUser();
  
  const query = supabase
    .from("video_projects")
    .select("*")
    .order("created_at", { ascending: false });

  // If user is authenticated, get their projects, otherwise get anonymous projects
  const { data, error } = user 
    ? await query.eq("user_id", user.id)
    : await query.is("user_id", null);

  if (error) throw error;
  return data.map(rowToProject);
}

export async function deleteProject(projectId: string): Promise<void> {
  const { error } = await supabase
    .from("video_projects")
    .delete()
    .eq("id", projectId);

  if (error) throw error;
}