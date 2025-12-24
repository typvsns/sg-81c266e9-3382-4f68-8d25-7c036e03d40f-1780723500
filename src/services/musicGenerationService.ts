/**
 * Music Generation Service
 * Handles AI music generation using Google Lyria 2 via Replicate
 */

interface MusicGenerationOptions {
  prompt: string;
  style: string;
  duration?: number; // Duration in seconds
}

interface MusicGenerationResult {
  success: boolean;
  audioUrl?: string;
  error?: string;
  provider?: string;
  fallback?: boolean;
}

/**
 * Generate music using Google Lyria 2 via Replicate
 */
export async function generateMusic(
  options: MusicGenerationOptions
): Promise<MusicGenerationResult> {
  const { prompt, style, duration = 30 } = options;

  try {
    console.log("🎵 Generating music with Lyria 2...");
    console.log("📝 Prompt:", prompt);
    console.log("🎼 Style:", style);

    const response = await fetch("/api/replicate/generate-music", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt, style, duration }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Lyria 2 API error:", data);
      
      // If Lyria 2 is not available, return fallback flag
      if (data.fallback) {
        return {
          success: false,
          error: "Lyria 2 not available - using sample music",
          fallback: true,
        };
      }

      return {
        success: false,
        error: data.error || "Failed to generate music with Lyria 2",
        provider: "replicate-lyria2",
      };
    }

    return {
      success: true,
      audioUrl: data.audioUrl,
      provider: "replicate-lyria2",
    };
  } catch (error) {
    console.error("Error generating music:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
      fallback: true,
    };
  }
}

/**
 * Get sample music URL for preview (fallback when Lyria 2 unavailable)
 */
export function getSampleMusicUrl(style: string): string {
  const sampleUrls: Record<string, string> = {
    upbeat: "https://www.bensound.com/bensound-music/bensound-ukulele.mp3",
    ambient: "https://www.bensound.com/bensound-music/bensound-slowmotion.mp3",
    epic: "https://www.bensound.com/bensound-music/bensound-epic.mp3",
    chill: "https://www.bensound.com/bensound-music/bensound-sunny.mp3",
    corporate: "https://www.bensound.com/bensound-music/bensound-creativeminds.mp3",
  };

  return sampleUrls[style] || sampleUrls.upbeat;
}