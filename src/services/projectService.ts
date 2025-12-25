import { supabase } from "@/integrations/supabase/client";
import { VideoProject, StyleOptions, Scene, VideoProjectStatus } from "@/types";

let autoSaveTimer: NodeJS.Timeout | null = null;
const AUTO_SAVE_DELAY = 2000;

interface EnhancedVideoProjectRow {
  id: string;
  user_id: string;
  status: string;
  platform: string;
  source_url: string;
  source_transcript: string;
  video_dimensions: string;
  art_style: string;
  video_type: string;
  content_instructions: string;
  tone: string;
  target_duration: number;
  hooks: any;
  selected_hook_index: number;
  scripts: any;
  selected_script_index: number;
  final_script: string;
  original_script: string;
  scenes: any;
  voiceover_voice: string;
  voiceover_audio_url: string;
  background_music_type: string;
  background_music_url: string;
  custom_music_prompt: string;
  still_image_motion: string;
  scene_transition: string;
  caption_settings: any;
  preview_video_url: string;
  final_video_url: string;
  generation_status_message: string;
  tokens_used: number;
  created_at: string;
  updated_at: string;
}

function rowToProject(row: any): VideoProject {
  return {
    id: row.id,
    url: row.source_url,
    platform: row.platform as any,
    status: row.status as VideoProjectStatus,
    video_dimensions: row.video_dimensions as any,
    art_style: row.art_style as any,
    video_type: row.video_type as any,
    content_instructions: row.content_instructions,
    tone: row.tone as any,
    target_duration: row.target_duration,
    hooks: row.hooks,
    selected_hook_index: row.selected_hook_index,
    scripts: row.scripts,
    selected_script_index: row.selected_script_index,
    final_script: row.final_script,
    original_script: row.original_script,
    generated_script: row.final_script,
    scenes: row.scenes,
    voiceover_voice: row.voiceover_voice,
    voiceover_audio_url: row.voiceover_audio_url,
    background_music_type: row.background_music_type,
    background_music_url: row.background_music_url,
    custom_music_prompt: row.custom_music_prompt,
    still_image_motion: row.still_image_motion as any,
    scene_transition: row.scene_transition as any,
    caption_settings: row.caption_settings,
    image_style: row.art_style as any,
    voiceover_style: row.voiceover_style as any,
    music_style: row.background_music_type as any,
    caption_style: row.caption_settings?.fontStyle,
    caption_position: row.caption_settings?.position,
    caption_size: row.caption_settings?.fontSize ? "medium" : undefined,
    aspect_ratio: row.video_dimensions as any,
    preview_video_url: row.preview_video_url,
    final_video_url: row.final_video_url,
    output_url: row.final_video_url,
    generation_status_message: row.generation_status_message,
    tokens_used: row.tokens_used,
    user_id: row.user_id,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

export async function createProject(
  url: string,
  platform: string
): Promise<VideoProject> {
  const { data: { user } } = await supabase.auth.getUser();
  
  try {
    const { data, error } = await supabase
      .from("video_projects_enhanced")
      .insert({
        source_url: url,
        platform,
        user_id: user?.id,
        status: "analyzing"
      })
      .select()
      .single();

    if (!error && data) return rowToProject(data);
  } catch (e) {
    console.warn("Enhanced table not found, falling back to legacy", e);
  }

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
}

export async function autoSaveProject(
  projectId: string,
  updates: Partial<EnhancedVideoProjectRow>
): Promise<void> {
  if (autoSaveTimer) {
    clearTimeout(autoSaveTimer);
  }

  autoSaveTimer = setTimeout(async () => {
    try {
      const { error } = await supabase
        .from("video_projects_enhanced")
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq("id", projectId);

      if (error) {
        const legacyUpdates: any = {};
        if (updates.status) legacyUpdates.status = updates.status;
        if (updates.final_script) legacyUpdates.generated_script = updates.final_script;
        if (updates.original_script) legacyUpdates.original_script = updates.original_script;
        if (updates.art_style) legacyUpdates.image_style = updates.art_style;
        if (updates.video_dimensions) legacyUpdates.aspect_ratio = updates.video_dimensions;
        
        if (Object.keys(legacyUpdates).length > 0) {
          await supabase
            .from("video_projects")
            .update(legacyUpdates)
            .eq("id", projectId);
        }
      }
    } catch (err) {
      console.error("Auto-save error:", err);
    }
  }, AUTO_SAVE_DELAY);
}

export async function updateProjectAnalysis(
  projectId: string,
  originalScript: string,
  generatedScript: string,
  metadata: Record<string, unknown>
): Promise<VideoProject> {
  const updates = {
    original_script: originalScript,
    final_script: generatedScript,
    metadata: metadata as any,
    status: "analyzed",
    updated_at: new Date().toISOString()
  };

  await supabase
    .from("video_projects_enhanced")
    .update(updates)
    .eq("id", projectId);

  return getProject(projectId);
}

export async function updateProjectScript(projectId: string, script: string): Promise<VideoProject> {
  await supabase
    .from("video_projects_enhanced")
    .update({
      final_script: script,
      updated_at: new Date().toISOString()
    })
    .eq("id", projectId);

  return getProject(projectId);
}

export async function updateProjectStyles(projectId: string, styles: StyleOptions) {
  const updates = {
    art_style: styles.imageStyle,
    voiceover_voice: styles.voiceId,
    background_music_type: styles.music,
    custom_music_prompt: styles.customMusicPrompt,
    background_music_url: styles.customMusicUrl,
    still_image_motion: styles.stillMotion,
    scene_transition: styles.transition,
    caption_settings: styles.captionSettings as any,
    video_dimensions: styles.aspectRatio,
    status: "analyzed",
    updated_at: new Date().toISOString()
  };

  await supabase
    .from("video_projects_enhanced")
    .update(updates)
    .eq("id", projectId);
}

export async function updateProjectScenes(projectId: string, scenes: Scene[]) {
  await supabase
    .from("video_projects_enhanced")
    .update({
      scenes: scenes as any,
      updated_at: new Date().toISOString()
    })
    .eq("id", projectId);
}

export async function getProject(projectId: string): Promise<VideoProject> {
  const { data: enhancedData, error: enhancedError } = await supabase
    .from("video_projects_enhanced")
    .select("*")
    .eq("id", projectId)
    .maybeSingle();

  if (!enhancedError && enhancedData) {
    return rowToProject(enhancedData);
  }

  const { data, error } = await supabase
    .from("video_projects")
    .select("*")
    .eq("id", projectId)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("Project not found");

  return rowToProject(data);
}

export async function getProjects(): Promise<VideoProject[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  try {
    const { data: enhancedData } = await supabase
      .from("video_projects_enhanced")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (enhancedData && enhancedData.length > 0) {
      return enhancedData.map(rowToProject);
    }
  } catch (e) {
    console.warn("Error fetching from enhanced table", e);
  }

  const { data, error } = await supabase
    .from("video_projects")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || []).map(rowToProject);
}

export const listUserProjects = getProjects;

export async function deleteProject(projectId: string): Promise<void> {
  await supabase.from("video_projects_enhanced").delete().eq("id", projectId);
  await supabase.from("video_projects").delete().eq("id", projectId);
}

export async function duplicateProject(projectId: string): Promise<VideoProject> {
  const project = await getProject(projectId);
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) throw new Error("User not authenticated");

  const { data, error } = await supabase
    .from("video_projects_enhanced")
    .insert({
      user_id: user.id,
      source_url: project.url,
      platform: project.platform,
      status: project.status,
      original_script: project.original_script,
      final_script: project.generated_script,
      scenes: project.scenes as any,
      art_style: project.art_style,
      video_dimensions: project.video_dimensions,
    })
    .select()
    .single();

  if (error) throw error;
  return rowToProject(data);
}

export async function updateProjectStatus(
  projectId: string,
  status: string,
  generationId?: string | null,
  statusMessage?: string
): Promise<void> {
  const updates: any = {
    status,
    updated_at: new Date().toISOString()
  };

  if (generationId) updates.generation_job_id = generationId;
  if (statusMessage) updates.generation_status_message = statusMessage;

  await supabase
    .from("video_projects_enhanced")
    .update(updates)
    .eq("id", projectId);
}

export async function saveProject(
  userId: string,
  videoUrl: string,
  originalScript: string,
  scenes: Scene[],
  metadata?: Record<string, unknown>
) {
  // Deprecated placeholder
}

export async function updateProjectGeneration(
  projectId: string,
  updates: Record<string, unknown>
) {
  // Deprecated placeholder
}