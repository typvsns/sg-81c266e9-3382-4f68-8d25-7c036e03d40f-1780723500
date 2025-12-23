import { updateProjectAnalysis, updateProjectStatus } from "./projectService";

export interface AnalyzeVideoParams {
  projectId: string;
  url: string;
  platform: "youtube" | "instagram" | "tiktok";
}

export async function analyzeVideo({ projectId, url, platform }: AnalyzeVideoParams) {
  try {
    await updateProjectStatus(projectId, "analyzing");

    let originalScript = "";
    let metadata: Record<string, any> = {};

    // 1. Fetch Video Data based on platform
    if (platform === "youtube") {
      const response = await fetch("/api/youtube/fetch-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch YouTube video");
      }
      
      const data = await response.json();
      originalScript = data.transcript;
      metadata = {
        title: data.title,
        description: data.description,
        duration: data.duration,
        thumbnail: data.thumbnail,
        channel: data.channelTitle,
        views: data.viewCount,
        videoUrl: data.videoUrl || url, // Store video URL for transcription
        originalData: data
      };
    } else if (platform === "instagram") {
      const response = await fetch("/api/instagram/fetch-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch Instagram video");
      }
      
      const data = await response.json();
      originalScript = data.transcript || data.description || "";
      metadata = {
        title: data.title,
        description: data.description,
        thumbnail: data.thumbnail,
        username: data.username,
        videoUrl: data.videoUrl,
        originalData: data
      };
    } else if (platform === "tiktok") {
      const response = await fetch("/api/tiktok/fetch-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to fetch TikTok video");
      }

      metadata = await response.json();
      console.log("🎬 TikTok API Response:", JSON.stringify(metadata, null, 2));
      console.log("📦 Metadata created:", {
        hasVideoUrl: !!metadata.videoUrl,
        videoUrl: metadata.videoUrl,
        hasDescription: !!metadata.description,
        description: metadata.description,
      });

      // Check if we got valid data from the API
      if (!metadata.videoUrl && !metadata.description) {
        throw new Error(
          "TikTok API returned empty data. This usually means:\n" +
          "1. The RapidAPI subscription is not active\n" +
          "2. The video might be private or unavailable\n" +
          "3. The API endpoint structure has changed\n\n" +
          "Please verify your RapidAPI subscription is active for the TikTok Scraper API."
        );
      }
    }

    // Validate that we have content to work with
    if (!originalScript || originalScript.trim().length === 0) {
      console.log("⚠️ No transcript found, attempting speech-to-text transcription...");
      console.log("📍 Current metadata state:", {
        hasVideoUrl: !!metadata.videoUrl,
        videoUrlValue: metadata.videoUrl,
        hasDescription: !!metadata.description,
        descriptionLength: metadata.description?.length || 0
      });
      
      // Fallback 1: Use speech-to-text transcription (PRIORITY 2)
      if (metadata.videoUrl) {
        console.log("🎙️ Transcribing audio from video URL:", metadata.videoUrl);
        
        try {
          const transcribeResponse = await fetch("/api/transcribe-audio", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ audioUrl: metadata.videoUrl }),
          });

          if (transcribeResponse.ok) {
            const transcribeData = await transcribeResponse.json();
            originalScript = transcribeData.transcript;
            console.log("✅ Successfully transcribed audio:", originalScript.substring(0, 100));
            
            // Add transcription metadata
            metadata.transcribed = true;
            metadata.transcriptionLanguage = transcribeData.language;
          } else {
            const errorData = await transcribeResponse.json();
            console.error("Speech-to-text failed:", errorData.error);
            console.log("Falling back to description...");
            
            // Fallback 2: Use description if transcription fails (PRIORITY 3)
            if (metadata.description && metadata.description.trim().length > 0) {
              console.log("Using description as final fallback");
              originalScript = metadata.description;
            } else {
              throw new Error(
                "Could not extract text from video. The video may not contain speech, or audio quality is too low."
              );
            }
          }
        } catch (transcribeError) {
          console.error("Transcription error:", transcribeError);
          
          // Final fallback to description
          if (metadata.description && metadata.description.trim().length > 0) {
            console.log("Using description as final fallback after transcription failure");
            originalScript = metadata.description;
          } else {
            throw new Error(
              "No transcript, speech, or description found for this video. Please try a different video."
            );
          }
        }
      } else {
        // No video URL available for transcription, try description
        if (metadata.description && metadata.description.trim().length > 0) {
          console.log("No video URL for transcription, using description");
          originalScript = metadata.description;
        } else {
          throw new Error(
            "No video URL available for transcription and no description found. Please try a different video."
          );
        }
      }
    }

    // Final validation
    if (!originalScript || originalScript.trim().length === 0) {
      throw new Error(
        "Failed to extract any content from the video. Please try a different video."
      );
    }

    // Log for debugging
    console.log("Original script length:", originalScript.length);
    console.log("Original script preview:", originalScript.substring(0, 200));

    // 2. AI Analysis & Script Generation
    const aiResponse = await fetch("/api/ai/analyze-script", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        originalScript,
        platform,
        videoMetadata: metadata,
      }),
    });

    if (!aiResponse.ok) {
      const errorData = await aiResponse.json();
      throw new Error(errorData.error || "Failed to analyze script");
    }
    
    const aiData = await aiResponse.json();
    const fullMetadata = { ...metadata, ...aiData.grokInsights };

    // 3. Update Project
    await updateProjectAnalysis(
      projectId,
      originalScript,
      aiData.generatedScript,
      fullMetadata
    );

    return {
      originalScript,
      generatedScript: aiData.generatedScript,
      metadata: fullMetadata,
      title: metadata.title,
      description: metadata.description,
      thumbnail: metadata.thumbnail
    };
  } catch (error) {
    console.error("Video analysis error:", error);
    await updateProjectStatus(projectId, "error");
    throw error;
  }
}