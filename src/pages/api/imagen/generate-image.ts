import type { NextApiRequest, NextApiResponse } from "next";
import { GoogleAuth } from "google-auth-library";

interface ImagenRequest {
  prompt: string;
  aspectRatio?: string;
  negativePrompt?: string;
}

interface ImagenResponse {
  imageUrl: string;
  prompt: string;
}

// Map aspect ratios to Imagen format
const getImagenAspectRatio = (aspectRatio: string): string => {
  switch (aspectRatio) {
    case "9:16": // Portrait (TikTok, Reels)
      return "9:16";
    case "16:9": // Landscape (YouTube)
      return "16:9";
    case "1:1": // Square (Instagram Feed)
      return "1:1";
    default:
      return "9:16";
  }
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ImagenResponse | { error: string; details?: string }>
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { prompt, aspectRatio = "9:16", negativePrompt = "" } = req.body as ImagenRequest;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  try {
    const projectId = process.env.GOOGLE_CLOUD_PROJECT_ID;
    const location = process.env.GOOGLE_CLOUD_LOCATION || "us-central1";
    const credentialsBase64 = process.env.GOOGLE_APPLICATION_CREDENTIALS_BASE64;

    // Validate environment variables
    if (!projectId) {
      console.error("Missing GOOGLE_CLOUD_PROJECT_ID environment variable");
      return res.status(500).json({ error: "Google Cloud Project ID not configured" });
    }

    if (!credentialsBase64) {
      console.error("Missing GOOGLE_APPLICATION_CREDENTIALS_BASE64 environment variable");
      return res.status(500).json({ error: "Google Cloud credentials not configured" });
    }

    // Decode base64 credentials and parse JSON
    let credentials;
    try {
      // CRITICAL: Strip ALL whitespace from base64 before decoding
      const cleanBase64 = credentialsBase64.replace(/\s/g, '');
      
      // Decode ONCE
      const credentialsJson = Buffer.from(cleanBase64, "base64").toString("utf-8");
      credentials = JSON.parse(credentialsJson);
      
      console.log("✅ Credentials decoded and parsed");
      console.log("Project ID:", credentials.project_id);
      console.log("Client Email:", credentials.client_email);
      
      // Fix private key: only replace literal \n sequences, strip \r
      if (credentials.private_key) {
        let fixedKey = credentials.private_key;
        
        // Remove any \r characters
        fixedKey = fixedKey.replace(/\r/g, '');
        
        // Only replace literal \n (backslash followed by n) with actual newlines
        // After JSON.parse, \\n in the JSON becomes \n in the string
        // We need to check if we actually have literal \n or actual newlines
        const hasLiteralBackslashN = fixedKey.includes('\\n');
        
        if (hasLiteralBackslashN) {
          // Replace literal \n with actual newlines
          fixedKey = fixedKey.replace(/\\n/g, '\n');
        }
        
        // Remove any trailing empty lines
        fixedKey = fixedKey.replace(/\n+$/, '\n');
        
        // Reconstruct key with proper line lengths
        const lines = fixedKey.split('\n');
        if (lines.length > 2 && lines[0].includes('BEGIN PRIVATE KEY')) {
          const header = lines[0];
          let footer = lines[lines.length - 1];
          
          // If footer is empty, try the second-to-last line
          if (!footer || footer.trim() === '') {
            footer = lines[lines.length - 2];
          }
          
          // If still no footer, find it
          if (!footer || !footer.includes('END PRIVATE KEY')) {
            footer = lines.find(line => line.includes('END PRIVATE KEY')) || '-----END PRIVATE KEY-----';
          }
          
          // Extract all body content (everything between header and footer)
          const bodyLines = lines.slice(1, -1).filter(line => 
            line.trim() !== '' && 
            !line.includes('END PRIVATE KEY') && 
            !line.includes('BEGIN PRIVATE KEY')
          );
          const bodyContent = bodyLines.join('');
          
          // Reconstruct with exactly 64 chars per line
          const reconstructedBody: string[] = [];
          for (let i = 0; i < bodyContent.length; i += 64) {
            reconstructedBody.push(bodyContent.substring(i, i + 64));
          }
          
          // Reassemble the key with proper footer
          fixedKey = [header, ...reconstructedBody, footer].join('\n');
        }
        
        credentials.private_key = fixedKey;
        
        // Validate key structure
        const finalLines = fixedKey.split('\n');
        console.log("✅ Private key processed");
        console.log("Total lines:", finalLines.length);
        console.log("First line:", finalLines[0]);
        console.log("Last line:", finalLines[finalLines.length - 1]);
        
        // Check if any body lines have incorrect lengths
        for (let i = 1; i < finalLines.length - 1; i++) {
          if (finalLines[i] && finalLines[i].length !== 64 && finalLines[i].length > 0) {
            console.warn(`⚠️ Line ${i + 1} has unusual length: ${finalLines[i].length} chars`);
          }
        }
      }
      
    } catch (error) {
      console.error("❌ Failed to decode/parse credentials:", error);
      return res.status(500).json({ 
        error: "Invalid Google credentials configuration",
        details: error instanceof Error ? error.message : String(error)
      });
    }

    // Get access token using service account
    let accessToken;
    try {
      const auth = new GoogleAuth({
        credentials,
        scopes: ["https://www.googleapis.com/auth/cloud-platform"],
      });

      const client = await auth.getClient();
      const tokenResponse = await client.getAccessToken();

      if (!tokenResponse.token) {
        throw new Error("Failed to get access token from Google Auth");
      }

      accessToken = tokenResponse.token;
      console.log("✅ Successfully obtained access token");
    } catch (authError) {
      console.error("❌ Authentication error:", authError);
      
      // Log more details about the credentials for debugging
      console.error("Credentials structure:", {
        hasPrivateKey: !!credentials.private_key,
        privateKeyLength: credentials.private_key?.length,
        privateKeyStart: credentials.private_key?.substring(0, 30),
        hasClientEmail: !!credentials.client_email,
        clientEmail: credentials.client_email
      });
      
      return res.status(500).json({ 
        error: `Authentication failed: ${authError instanceof Error ? authError.message : "Unknown error"}`,
        details: authError instanceof Error ? authError.stack : undefined
      });
    }

    // Convert aspect ratio to Imagen format
    const imagenAspectRatio = getImagenAspectRatio(aspectRatio);

    // Call Vertex AI Imagen API
    const endpoint = `https://${location}-aiplatform.googleapis.com/v1/projects/${projectId}/locations/${location}/publishers/google/models/imagegeneration@006:predict`;

    const requestBody = {
      instances: [
        {
          prompt: prompt,
        },
      ],
      parameters: {
        sampleCount: 1,
        aspectRatio: imagenAspectRatio,
        negativePrompt: negativePrompt,
        safetyFilterLevel: "block_some",
        personGeneration: "allow_adult",
      },
    };

    console.log("Calling Imagen API with prompt:", prompt.substring(0, 100) + "...");

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Imagen API Error:", errorText);
      throw new Error(`Imagen API failed: ${response.status} ${errorText}`);
    }

    const data = await response.json();

    // Extract image from response
    if (!data.predictions || !data.predictions[0] || !data.predictions[0].bytesBase64Encoded) {
      console.error("Unexpected Imagen API response:", JSON.stringify(data));
      throw new Error("No image generated in API response");
    }

    // Convert base64 to data URL
    const base64Image = data.predictions[0].bytesBase64Encoded;
    const imageUrl = `data:image/png;base64,${base64Image}`;

    console.log("Image generated successfully");

    return res.status(200).json({
      imageUrl,
      prompt,
    });
  } catch (error) {
    console.error("Image generation error:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to generate image",
    });
  }
}