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

export interface StyleOptions {
  imageStyle: "cinematic" | "minimal" | "vibrant" | "documentary" | "animated" | "artistic";
  voiceoverStyle: "professional" | "energetic" | "calm" | "dramatic" | "casual" | "authoritative";
  music: "upbeat" | "ambient" | "epic" | "chill" | "corporate" | "none";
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