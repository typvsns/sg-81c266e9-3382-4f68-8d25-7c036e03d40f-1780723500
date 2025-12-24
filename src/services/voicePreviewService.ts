/**
 * Voice Preview Service
 * Generates and caches voice preview samples for the style customizer
 */

const VOICE_PREVIEW_CACHE = new Map<string, string>();

export async function generateVoicePreview(
  voiceId: string,
  text: string
): Promise<string> {
  // Check cache first
  const cacheKey = `${voiceId}-${text}`;
  const cached = VOICE_PREVIEW_CACHE.get(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    const response = await fetch("/api/elevenlabs/generate-voice", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        voiceId,
        preview: true, // Flag for shorter, preview-only generation
      }),
    });

    if (!response.ok) {
      throw new Error(`Voice preview generation failed: ${response.statusText}`);
    }

    const blob = await response.blob();
    const audioUrl = URL.createObjectURL(blob);

    // Cache the URL
    VOICE_PREVIEW_CACHE.set(cacheKey, audioUrl);

    return audioUrl;
  } catch (error) {
    console.error("Error generating voice preview:", error);
    throw error;
  }
}

/**
 * Cleanup function to revoke cached blob URLs
 * Should be called when component unmounts or cache needs to be cleared
 */
export function clearVoicePreviewCache(): void {
  VOICE_PREVIEW_CACHE.forEach((url) => {
    URL.revokeObjectURL(url);
  });
  VOICE_PREVIEW_CACHE.clear();
}

/**
 * Preload voice previews for better UX
 * Can be called when the customizer page loads
 */
export async function preloadVoicePreviews(
  voiceIds: string[],
  sampleText: string
): Promise<void> {
  const promises = voiceIds.map((voiceId) =>
    generateVoicePreview(voiceId, sampleText).catch((error) => {
      console.warn(`Failed to preload preview for ${voiceId}:`, error);
    })
  );

  await Promise.allSettled(promises);
}