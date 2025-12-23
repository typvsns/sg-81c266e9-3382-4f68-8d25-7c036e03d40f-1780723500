export type Platform = "youtube" | "instagram" | "tiktok";

export interface VideoAnalysis {
  originalScript: string;
  generatedScript: string;
  metadata: Record<string, any>;
}

export interface CaptionStyle {
  style: "modern" | "classic" | "bold" | "minimal" | "outline" | "shadow";
  position: "top" | "center" | "bottom";
  size: "small" | "medium" | "large";
}

export type ImageStyle = "cinematic" | "minimal" | "vibrant" | "documentary" | "animated" | "artistic";
export type VoiceoverStyle = "professional" | "energetic" | "calm" | "dramatic" | "casual" | "authoritative";
export type MusicStyle = "upbeat" | "ambient" | "epic" | "chill" | "corporate" | "none";

export interface StyleOptions {
  imageStyle: ImageStyle;
  voiceoverStyle: VoiceoverStyle;
  music: MusicStyle;
  captionStyle: CaptionStyle;
}

// Flat structure matching Supabase DB row for easier frontend usage
export interface VideoProject {
  id: string;
  url: string;
  platform: Platform;
  status: "draft" | "analyzing" | "analyzed" | "editing" | "generating" | "completed" | "failed" | "error";
  
  // Analysis data
  original_script?: string;
  generated_script?: string;
  metadata?: Record<string, any>;
  
  // Style settings
  image_style?: ImageStyle;
  voiceover_style?: VoiceoverStyle;
  music?: MusicStyle;
  caption_style?: CaptionStyle;
  
  // Generation status
  progress?: number;
  generation_job_id?: string;
  output_url?: string;
  
  // Metadata
  user_id?: string;
  created_at: string;
  updated_at?: string;
}