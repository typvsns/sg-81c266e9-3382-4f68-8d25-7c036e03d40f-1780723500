export interface VideoAnalysis {
  id: string;
  url: string;
  platform: "youtube" | "instagram" | "tiktok";
  originalScript: string;
  generatedScript: string;
  metadata: {
    title?: string;
    duration?: number;
    thumbnail?: string;
    views?: number;
    author?: string;
    [key: string]: unknown;
  };
  createdAt: Date;
}

export interface CaptionStyle {
  style: "modern" | "classic" | "bold";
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

export interface VideoProject {
  id?: string;
  analysis?: VideoAnalysis;
  styles?: StyleOptions;
  status?: "draft" | "analyzing" | "analyzed" | "editing" | "generating" | "completed" | "error";
  progress?: number;
  outputUrl?: string;
  generationJobId?: string;
}