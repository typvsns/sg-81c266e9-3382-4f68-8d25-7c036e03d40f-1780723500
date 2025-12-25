export const ERROR_MESSAGES = {
  INVALID_URL: "Please enter a valid video URL from a supported platform",
  VIDEO_UNAVAILABLE: "We couldn't access this video. It may be private or deleted.",
  GENERATION_FAILED: "Something went wrong. Please try again.",
  INSUFFICIENT_TOKENS: "You need {count} more tokens for this action.",
  INSUFFICIENT_VIDEOS: "You need {count} more video credits for this action.",
  NETWORK_ERROR: "Connection lost. Your work is saved.",
  EXPORT_FAILED: "Video export failed. Please try again.",
  AUTH_REQUIRED: "Please sign in to continue.",
  SERVER_ERROR: "Server error occurred. Please try again later.",
  RATE_LIMIT: "Too many requests. Please wait a moment.",
  INVALID_INPUT: "Invalid input provided. Please check and try again.",
  TRANSCRIPTION_FAILED: "Failed to transcribe audio. Please try again.",
  IMAGE_GENERATION_FAILED: "Image generation failed. Please try again.",
  ANIMATION_GENERATION_FAILED: "Animation generation failed. Please try again.",
  VOICE_GENERATION_FAILED: "Voice generation failed. Please try again.",
  MUSIC_GENERATION_FAILED: "Music generation failed. Please try again.",
  VIDEO_TOO_LONG: "Videos longer than 5 minutes will be automatically summarized to fit within the 5-minute maximum output length.",
  SAVE_FAILED: "Failed to save your work. Please try again.",
} as const;

export function getErrorMessage(
  errorType: keyof typeof ERROR_MESSAGES,
  params?: Record<string, string | number>
): string {
  let message: string = ERROR_MESSAGES[errorType];
  
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      message = message.replace(`{${key}}`, String(value));
    });
  }
  
  return message;
}

export function formatLastSaved(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  
  if (diffMinutes < 1) return "Last saved: just now";
  if (diffMinutes === 1) return "Last saved: 1 minute ago";
  if (diffMinutes < 60) return `Last saved: ${diffMinutes} minutes ago`;
  
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours === 1) return "Last saved: 1 hour ago";
  if (diffHours < 24) return `Last saved: ${diffHours} hours ago`;
  
  return `Last saved: ${date.toLocaleDateString()}`;
}