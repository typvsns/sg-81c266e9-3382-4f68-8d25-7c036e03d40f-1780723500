import type { NextApiRequest, NextApiResponse } from "next";

/**
 * Transcribe audio from a video URL using AssemblyAI
 * This is used as a fallback when no transcript is available from the platform
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { audioUrl } = req.body;

  if (!audioUrl) {
    return res.status(400).json({ error: "Audio URL is required" });
  }

  const apiKey = process.env.ASSEMBLYAI_API_KEY;

  if (!apiKey) {
    console.error("AssemblyAI API key not configured");
    return res.status(500).json({
      error: "Speech-to-text service not configured. Please add ASSEMBLYAI_API_KEY to environment variables.",
    });
  }

  try {
    console.log("Starting transcription for audio URL:", audioUrl);

    // Step 1: Submit transcription request
    const transcriptResponse = await fetch("https://api.assemblyai.com/v2/transcript", {
      method: "POST",
      headers: {
        authorization: apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        audio_url: audioUrl,
        language_code: "en", // Auto-detect can be enabled with "auto"
      }),
    });

    if (!transcriptResponse.ok) {
      const errorData = await transcriptResponse.text();
      console.error("AssemblyAI submission error:", errorData);
      throw new Error(`Failed to submit transcription: ${transcriptResponse.status}`);
    }

    const { id: transcriptId } = await transcriptResponse.json();
    console.log("Transcription submitted with ID:", transcriptId);

    // Step 2: Poll for completion (max 5 minutes, check every 3 seconds)
    const maxAttempts = 100;
    let attempts = 0;
    let transcriptData: any;

    while (attempts < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 3000)); // Wait 3 seconds

      const pollingResponse = await fetch(
        `https://api.assemblyai.com/v2/transcript/${transcriptId}`,
        {
          headers: {
            authorization: apiKey,
          },
        }
      );

      if (!pollingResponse.ok) {
        console.error("Polling error:", pollingResponse.status);
        throw new Error(`Failed to check transcription status: ${pollingResponse.status}`);
      }

      transcriptData = await pollingResponse.json();
      console.log(`Transcription status (attempt ${attempts + 1}):`, transcriptData.status);

      if (transcriptData.status === "completed") {
        console.log("Transcription completed successfully");
        break;
      } else if (transcriptData.status === "error") {
        console.error("Transcription error:", transcriptData.error);
        throw new Error(`Transcription failed: ${transcriptData.error}`);
      }

      attempts++;
    }

    if (attempts >= maxAttempts) {
      throw new Error("Transcription timed out after 5 minutes");
    }

    // Step 3: Return the transcript
    const transcript = transcriptData.text || "";

    if (!transcript || transcript.trim().length === 0) {
      throw new Error("No speech detected in the audio");
    }

    console.log("Transcript length:", transcript.length);
    console.log("Transcript preview:", transcript.substring(0, 200));

    return res.status(200).json({
      transcript,
      confidence: transcriptData.confidence,
      words: transcriptData.words?.length || 0,
    });
  } catch (error) {
    console.error("Transcription error:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to transcribe audio",
    });
  }
}