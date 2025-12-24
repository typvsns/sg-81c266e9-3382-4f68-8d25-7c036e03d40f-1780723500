import type { NextApiRequest, NextApiResponse } from "next";
import { GoogleAuth } from "google-auth-library";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const credentialsBase64 = process.env.GOOGLE_APPLICATION_CREDENTIALS_BASE64;
    
    if (!credentialsBase64) {
      return res.status(500).json({ error: "No credentials found" });
    }

    // Decode base64
    const credentialsJson = Buffer.from(credentialsBase64, "base64").toString("utf-8");
    console.log("Decoded JSON length:", credentialsJson.length);
    
    // Parse JSON
    const credentials = JSON.parse(credentialsJson);
    console.log("Project ID:", credentials.project_id);
    console.log("Client email:", credentials.client_email);
    
    // Check private key
    const privateKey = credentials.private_key;
    console.log("Private key type:", typeof privateKey);
    console.log("Private key length:", privateKey?.length);
    console.log("Private key first 50 chars:", privateKey?.substring(0, 50));
    console.log("Private key last 50 chars:", privateKey?.substring(privateKey.length - 50));
    console.log("Contains \\n:", privateKey?.includes("\\n"));
    console.log("Contains newline:", privateKey?.includes("\n"));
    
    // Try to fix newlines - the key has literal \n that need to become actual newlines
    let fixedKey = privateKey;
    
    // After JSON.parse, \\n in the JSON becomes \n (single char)
    // We need to replace single \n chars with actual newlines
    const lines = fixedKey.split("\n");
    console.log("Split into", lines.length, "lines");
    console.log("First line:", lines[0]);
    console.log("Last line:", lines[lines.length - 1]);
    
    // The key should start with -----BEGIN and end with -----END
    if (!lines[0].includes("BEGIN PRIVATE KEY")) {
      console.log("❌ Key doesn't start with BEGIN marker");
      return res.status(500).json({ 
        error: "Invalid private key format - missing BEGIN marker",
        details: {
          firstLine: lines[0],
          lineCount: lines.length
        }
      });
    }
    
    // Create fixed credentials
    const fixedCredentials = {
      ...credentials,
      private_key: fixedKey
    };
    
    // Try to authenticate
    console.log("Attempting authentication...");
    const auth = new GoogleAuth({
      credentials: fixedCredentials,
      scopes: ["https://www.googleapis.com/auth/cloud-platform"],
    });

    const client = await auth.getClient();
    const tokenResponse = await client.getAccessToken();
    
    if (!tokenResponse.token) {
      throw new Error("No token received");
    }
    
    console.log("✅ Authentication successful!");
    
    return res.status(200).json({ 
      success: true,
      message: "Authentication successful",
      tokenLength: tokenResponse.token.length
    });
    
  } catch (error) {
    console.error("❌ Test failed:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : undefined
    });
  }
}