export interface VideoAnalysis {
  id: string;
  url: string;
  platform: "youtube" | "instagram" | "tiktok";
  originalScript: string;
  generatedScript: string;
  metadata: {
    title: string;
    duration: number;
    thumbnail: string;
  };
  createdAt: Date;
}

export interface StyleOptions {
  imageStyle: ImageStyle;
  voiceoverStyle: VoiceoverStyle;
  music: MusicStyle;
  captionStyle: CaptionStyle;
}

export type ImageStyle = 
  | "cinematic"
  | "minimal"
  | "vibrant"
  | "documentary"
  | "animated"
  | "artistic";

export type VoiceoverStyle = 
  | "professional"
  | "energetic"
  | "calm"
  | "dramatic"
  | "casual"
  | "authoritative";

export type MusicStyle = 
  | "upbeat"
  | "ambient"
  | "epic"
  | "chill"
  | "corporate"
  | "none";

export interface CaptionStyle {
  style: "bold" | "minimal" | "modern" | "classic" | "animated";
  position: "top" | "center" | "bottom";
  size: "small" | "medium" | "large";
}

export interface VideoProject {
  id: string;
  analysis: VideoAnalysis;
  styles: StyleOptions;
  status: "analyzing" | "editing" | "generating" | "completed" | "error";
  outputUrl?: string;
  progress: number;
}