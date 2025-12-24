/**
 * Voice Preview Service
 * Handles voiceover preview samples using ElevenLabs API
 */

interface VoicePreviewOptions {
  voiceId: string;
  text: string;
}

interface VoicePreviewResult {
  success: boolean;
  audioUrl?: string;
  error?: string;
}

// Map voice styles to ElevenLabs voice IDs
// These are example IDs - replace with actual voice IDs from your ElevenLabs account
const VOICE_ID_MAP: Record<string, string> = {
  professional: "21m00Tcm4TlvDq8ikWAM", // Rachel - Professional
  energetic: "AZnzlk1XvdvUeBnXmlld", // Domi - Energetic
  calm: "EXAVITQu4vr4xnSDxMaL", // Bella - Calm
  dramatic: "ErXwobaYiN019PkySvjV", // Antoni - Dramatic
  casual: "MF3mGyEYCl7XYWbV9V6O", // Elli - Casual
  authoritative: "TxGEqnHWrfWFTfGW9XjX", // Josh - Authoritative
};

const PREVIEW_TEXT = "Transform any video into viral content with AI-powered script generation and stunning visuals.";

/**
 * Get voice preview URL using ElevenLabs API
 */
export async function getVoicePreview(
  voiceStyle: string
): Promise<VoicePreviewResult> {
  try {
    const voiceId = VOICE_ID_MAP[voiceStyle];
    
    if (!voiceId) {
      return {
        success: false,
        error: "Voice style not found",
      };
    }

    console.log("🎤 Generating voice preview for:", voiceStyle);

    const response = await fetch("/api/elevenlabs/generate-voice", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: PREVIEW_TEXT,
        voiceId: voiceId,
        preview: true, // Flag to indicate this is a preview
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("ElevenLabs preview error:", data);
      return {
        success: false,
        error: data.error || "Failed to generate voice preview",
      };
    }

    return {
      success: true,
      audioUrl: data.audioUrl,
    };
  } catch (error) {
    console.error("Error generating voice preview:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}

/**
 * Get all voice preview URLs (for preloading)
 */
export async function getAllVoicePreviews(): Promise<Record<string, string>> {
  const voiceStyles = Object.keys(VOICE_ID_MAP);
  const previews: Record<string, string> = {};

  await Promise.all(
    voiceStyles.map(async (style) => {
      const result = await getVoicePreview(style);
      if (result.success && result.audioUrl) {
        previews[style] = result.audioUrl;
      }
    })
  );

  return previews;
}