export type Platform = "youtube" | "instagram" | "tiktok" | "upload" | "youtube-shorts";

export type UserRole = "FREE" | "STARTER" | "CREATOR" | "PRO" | "AGENCY" | "ENTERPRISE" | "ADMIN";

export interface SubscriptionPlan {
  role: UserRole;
  name: string;
  monthlyVideos: number;
  monthlyTokens: number;
  monthlyPrice: number;
  features: string[];
}

export const SUBSCRIPTION_PLANS: Record<UserRole, SubscriptionPlan> = {
  FREE: {
    role: "FREE",
    name: "Free",
    monthlyVideos: 1,
    monthlyTokens: 60,
    monthlyPrice: 0,
    features: ["1 video", "60 tokens included", "12 art styles", "11 video types", "25 AI voices", "1080p HD export", "Community support"],
  },
  STARTER: {
    role: "STARTER",
    name: "Starter",
    monthlyVideos: 15,
    monthlyTokens: 500,
    monthlyPrice: 24.95,
    features: ["15 videos per month", "500 tokens included", "All 12 art styles", "All 11 video types", "25 AI voices", "Unused credits roll over", "1080p HD export", "Email support"],
  },
  CREATOR: {
    role: "CREATOR",
    name: "Creator",
    monthlyVideos: 40,
    monthlyTokens: 1500,
    monthlyPrice: 49.95,
    features: ["40 videos per month", "1,500 tokens included", "All 12 art styles", "All 11 video types", "25 AI voices", "Unused credits roll over", "Priority processing", "1080p HD export", "Priority email support"],
  },
  PRO: {
    role: "PRO",
    name: "Pro",
    monthlyVideos: 100,
    monthlyTokens: 5000,
    monthlyPrice: 99.95,
    features: ["100 videos per month", "5,000 tokens included", "All 12 art styles + Early access to new styles", "All 11 video types", "25 AI voices", "Unused credits roll over", "Fastest processing", "1080p HD export", "Priority support"],
  },
  AGENCY: {
    role: "AGENCY",
    name: "Agency",
    monthlyVideos: 300,
    monthlyTokens: 20000,
    monthlyPrice: 199.95,
    features: ["300 videos per month", "20,000 tokens included", "All 12 art styles + Beta features", "All 11 video types", "25 AI voices", "Unused credits roll over", "Fastest processing", "1080p HD export", "Dedicated account manager"],
  },
  ENTERPRISE: {
    role: "ENTERPRISE",
    name: "Enterprise",
    monthlyVideos: 500,
    monthlyTokens: 50000,
    monthlyPrice: 499,
    features: ["Custom volume", "Custom tokens", "All styles", "4K quality", "Dedicated support", "Custom branding", "API access"],
  },
  ADMIN: {
    role: "ADMIN",
    name: "Admin",
    monthlyVideos: -1,
    monthlyTokens: -1,
    monthlyPrice: 0,
    features: ["Unlimited videos", "Unlimited tokens", "Full platform access", "All features"],
  },
};

export interface Hook {
  id: string;
  content: string;
}

export interface ScriptVersion {
  id: string;
  content: string;
  wordCount: number;
  readTime: number;
  approach?: string;
  selectedHookIndex?: number;
}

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

export type VideoType = "history" | "art" | "science" | "fun-facts" | "motivational" | "how-to" | "travel" | "life-hacks" | "fitness" | "fantasy" | "cooking" | "explainer";

export type VideoTone = "friendly" | "interesting" | "formal" | "educational" | "funny" | "inspirational" | "scary" | "engaging";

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
export type VideoProjectStatus = "draft" | "analyzing" | "analyzed" | "editing" | "generating" | "preview_ready" | "completed" | "failed" | "error" | "archived";

export interface VideoProject {
  id: string;
  url: string;
  platform: Platform;
  status: VideoProjectStatus;
  
  // Analysis data
  original_script?: string;
  generated_script?: string;
  scenes?: Scene[];
  metadata?: Record<string, unknown>;
  
  // Page 1 data
  video_dimensions?: AspectRatio;
  art_style?: ImageStyle;
  video_type?: VideoType;
  content_instructions?: string;
  tone?: VideoTone;
  target_duration?: number;
  
  // Page 2 data
  hooks?: string[];
  selected_hook_index?: number;
  scripts?: ScriptOption[];
  selected_script_index?: number;
  final_script?: string;
  
  // Page 3 data (scenes with enhanced tracking)
  
  // Page 4 data
  voiceover_voice?: string;
  voiceover_audio_url?: string;
  background_music_type?: string;
  background_music_url?: string;
  custom_music_prompt?: string;
  still_image_motion?: StillMotionEffect;
  scene_transition?: TransitionEffect;
  caption_settings?: CaptionStyleSettings;
  
  // Pages 5-6 data
  preview_video_url?: string;
  final_video_url?: string;
  
  // Video Metadata (from analysis)
  video_title?: string;
  video_description?: string;
  video_duration?: string;
  video_thumbnail?: string;
  
  // Style settings (legacy - now in Page 4 data)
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
  generation_status_message?: string;
  output_url?: string;
  
  // Token tracking
  tokens_used?: number;
  
  // Metadata
  user_id?: string;
  created_at: string;
  updated_at?: string;
}

export interface Scene {
  id: string;
  index: number;
  description: string;
  duration: number;
  movement: string;
  imageUrl?: string;
  videoUrl?: string;
  narration: string;
  imageRegenerationCount?: number;
  isAnimated?: boolean;
  animationUrl?: string;
  animationDuration?: number;
  animationPrompt?: string;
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
  transcript: string;
  originalScript: string;
  duration: number;
  generatedScript: string;
  scenes: Scene[];
  aspectRatio: "16:9" | "9:16" | "1:1";
  imageStyle: ImageStyle;
  videoType: VideoType;
  videoTone: VideoTone;
  tone: string;
  targetDuration: number;
  contentInstructions: string;
  hookOptions: string[];
  scriptOptions: ScriptVersion[];
  selectedHook?: string;
  selectedScript?: string;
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

export interface VideoGenerationProgress {
  status: "processing" | "completed" | "failed";
  progress: number;
  currentStep: string;
  estimatedTimeRemaining?: number;
  videoUrl?: string;
  error?: string;
}

export interface VideoExportSpecs {
  resolution: "1080p" | "720p" | "4K";
  aspectRatio: AspectRatio;
  format: "mp4" | "mov" | "webm";
  fileSize?: string;
  duration?: string;
}

export interface TokenCost {
  action: string;
  cost: number;
  type: "video" | "token";
}

export const TOKEN_COSTS = {
  NEW_VIDEO: { action: "create_video", cost: 1, type: "video" as const },
  IMAGE_REGEN_FREE: { action: "image_regen_first", cost: 0, type: "token" as const },
  IMAGE_REGEN: { action: "image_regen", cost: 5, type: "token" as const },
  ANIMATION_5S: { action: "animation_5s", cost: 30, type: "token" as const },
  ANIMATION_10S: { action: "animation_10s", cost: 60, type: "token" as const },
  VOICEOVER_REGEN: { action: "voiceover_regen", cost: 15, type: "token" as const },
  TRANSLATE: { action: "translate", cost: 2, type: "token" as const },
} as const;

export interface UserBalance {
  videos: number;
  tokens: number;
  videosRollover: number;
  tokensRollover: number;
}

export interface TokenTransaction {
  id: string;
  userId: string;
  action: string;
  cost: number;
  type: "video" | "token";
  balanceBefore: number;
  balanceAfter: number;
  metadata?: Record<string, unknown>;
  createdAt: string;
}