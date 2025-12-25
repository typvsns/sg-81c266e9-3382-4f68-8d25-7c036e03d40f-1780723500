export type Platform = "youtube" | "instagram" | "tiktok" | "upload" | "youtube-shorts";

export interface VideoMetadata {
  title: string;
  description: string;
  thumbnail: string;
}

export interface VideoAnalysis {
  originalScript: string;
  generatedScript: string;
  scenes: SceneDescription[];
  videoMetadata?: VideoMetadata;
  metadata?: Record<string, unknown>;
}

export interface SceneDescription {
  sceneNumber: number;
  timestamp: string;
  duration: number;
  narration: string;
  visualDescription: string;
  imageStyle: string;
  cameraAngle: string;
  lighting: string;
  mood: string;
}

export type CaptionStyle = "modern" | "classic" | "minimal" | "bold" | "outlined" | "animated";
export type CaptionPosition = "top" | "center" | "bottom";
export type CaptionSize = "small" | "medium" | "large";
export type AspectRatio = "16:9" | "9:16" | "1:1" | "4:5" | "4:3";

export type ImageStyle = "cinematic" | "minimal" | "vibrant" | "documentary" | "animated" | "artistic" | "anime" | "scary" | "watercolor" | "pixel-art" | "tattoo-flash" | "classic-movie";
export type VoiceoverStyle = "professional" | "energetic" | "calm" | "dramatic" | "casual" | "authoritative";
export type MusicStyle = "upbeat" | "ambient" | "epic" | "chill" | "corporate" | "none";

export type VideoType = "history" | "art" | "science" | "fun-facts" | "motivational" | "how-to" | "travel" | "life-hacks" | "fitness" | "fantasy" | "cooking";

export type VideoTone = "friendly" | "interesting" | "formal" | "educational" | "funny" | "inspirational" | "scary";

export type StillMotionEffect = "none" | "bounce-zoom" | "zoom-in" | "cinematic" | "pan-left" | "pan-right" | "pan-up" | "pan-down" | "pan-up-left" | "pan-down-right";

export type TransitionEffect = "none" | "slide" | "cube" | "fade" | "flip" | "wipe";

export type CaptionFontStyle = "clean-sans" | "bold-impact" | "classic-serif" | "handwritten" | "comic" | "typewriter" | "script" | "rounded";

export type FontWeight = "light" | "regular" | "medium" | "bold" | "extra-bold";

export interface CaptionStyleSettings {
  fontStyle: CaptionFontStyle;
  fontSize: number;
  fontWeight: FontWeight;
  fontColor: string;
  position: CaptionPosition;
  textShadow: {
    enabled: boolean;
    color: string;
    blur: number;
    offset: number;
  };
  stroke: {
    enabled: boolean;
    color: string;
    width: number;
  };
}

export interface StyleOptions {
  theme: "light" | "dark" | "system";
  imageStyle: ImageStyle;
  voiceId: string;
  voiceoverStyle: VoiceoverStyle;
  music: MusicStyle;
  transitionSpeed: number;
  musicVolume: number;
  captionStyle: CaptionStyle;
  captionPosition: CaptionPosition;
  captionSize: CaptionSize;
  aspectRatio: AspectRatio;
  videoType?: VideoType;
  videoTone?: VideoTone;
  targetDuration?: number;
  contentInstructions?: string;
  stillMotion?: StillMotionEffect;
  transition?: TransitionEffect;
  captionSettings?: CaptionStyleSettings;
  customMusicPrompt?: string;
  customMusicUrl?: string;
}

export type VideoStyles = StyleOptions;

// Flat structure matching Supabase DB row for easier frontend usage
export interface VideoProject {
  id: string;
  url: string;
  platform: Platform;
  status: "draft" | "analyzing" | "analyzed" | "editing" | "generating" | "completed" | "failed" | "error";
  
  // Analysis data
  original_script?: string;
  generated_script?: string;
  scenes?: Scene[];
  metadata?: Record<string, unknown>;
  
  // Video Metadata (from analysis)
  video_title?: string;
  video_description?: string;
  video_duration?: string;
  video_thumbnail?: string;
  
  // Style settings
  image_style?: ImageStyle;
  voiceover_style?: VoiceoverStyle;
  music_style?: MusicStyle;
  caption_style?: CaptionStyle;
  caption_position?: CaptionPosition;
  caption_size?: CaptionSize;
  aspect_ratio?: AspectRatio;
  
  // Generation status
  progress?: number;
  generation_job_id?: string;
  output_url?: string;
  
  // Metadata
  user_id?: string;
  created_at: string;
  updated_at?: string;
}

export interface Scene {
  id: string;
  description: string;
  duration: number;
  movement: string;
  imageUrl?: string;
  videoUrl?: string;
  narration: string;
}

export interface VideoGenerationRequest {
  script: string;
  scenes: Scene[];
  imageStyle: string;
  voiceoverStyle: string;
  music: string;
  captionStyle: string;
  captionPosition: string;
  captionSize: string;
}

export interface VideoAnalysisResult {
  projectId: string;
  platform: Platform;
  videoUrl: string;
  transcript?: string;
  originalScript?: string;
  duration: number;
  generatedScript: string;
  scenes: Scene[];
  aspectRatio: AspectRatio;
  imageStyle?: ImageStyle;
  videoType?: VideoType;
  videoTone?: VideoTone;
  targetDuration?: number;
  contentInstructions?: string;
  hookOptions?: string[];
  scriptOptions?: ScriptOption[];
  metadata?: {
    title?: string;
    description?: string;
    duration?: number;
    thumbnail?: string;
    [key: string]: unknown;
  };
}

export interface ScriptOption {
  id: string;
  content: string;
  wordCount: number;
  readTime: number;
}

export interface HookScriptSelection {
  hook: string;
  script: string;
}