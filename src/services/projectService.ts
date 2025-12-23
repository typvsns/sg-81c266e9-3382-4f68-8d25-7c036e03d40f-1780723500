import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { VideoProject, StyleOptions, CaptionStyle } from "@/types";

type VideoProjectRow = Database["public"]["Tables"]["video_projects"]["Row"];
type VideoProjectInsert = Database["public"]["Tables"]["video_projects"]["Insert"];
type VideoProjectUpdate = Database["public"]["Tables"]["video_projects"]["Update"];
type Json = Database["public"]["Tables"]["video_projects"]["Insert"]["metadata"];

// Helper to safely cast JSON to specific types
function castToCaptionStyle(json: unknown): CaptionStyle {
  const defaultStyle: CaptionStyle = {
    style: "modern",
    position: "bottom",
    size: "medium",
  };
  
  if (!json || typeof json !== "object") return defaultStyle;
  return json as CaptionStyle;
}

// Convert database row to VideoProject type
function rowToProject(row: VideoProjectRow): VideoProject {
  return {
    id: row.id,
    analysis: row.original_script ? {
      id: row.id,
      url: row.source_url,
      platform: row.platform as "youtube" | "instagram" | "tiktok",
      originalScript: row.original_script,
      generatedScript: row.generated_script || "",
      metadata: (row.metadata as Record<string, unknown>) || {},
      createdAt: new Date(row.created_at),
    } : undefined,
    styles: {
      imageStyle: (row.image_style || "cinematic") as StyleOptions["imageStyle"],
      voiceoverStyle: (row.voiceover_style || "professional") as StyleOptions["voiceoverStyle"],
      music: (row.music || "upbeat") as StyleOptions["music"],
      captionStyle: castToCaptionStyle(row.caption_style),
    },
    status: row.status as VideoProject["status"],
    progress: row.progress || 0,
    outputUrl: row.output_url || undefined,
    generationJobId: row.generation_job_id || undefined,
  };
}

export async function createProject(url: string, platform: "youtube" | "instagram" | "tiktok"): Promise<VideoProject> {
  const { data: { user } } = await supabase.auth.getUser();
  
  const insert: VideoProjectInsert = {
    user_id: user?.id || null,
    source_url: url,
    platform,
    status: "draft",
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

export async function updateProjectStyles(projectId: string, styles: StyleOptions): Promise<VideoProject> {
  const update: VideoProjectUpdate = {
    image_style: styles.imageStyle,
    voiceover_style: styles.voiceoverStyle,
    music: styles.music,
    caption_style: styles.captionStyle as unknown as Database["public"]["Tables"]["video_projects"]["Update"]["caption_style"],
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

export async function updateProjectStatus(
  projectId: string,
  status: VideoProject["status"],
  progress?: number,
  generationJobId?: string,
  outputUrl?: string
): Promise<VideoProject> {
  const update: VideoProjectUpdate = {
    status,
    ...(progress !== undefined && { progress }),
    ...(generationJobId && { generation_job_id: generationJobId }),
    ...(outputUrl && { output_url: outputUrl }),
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