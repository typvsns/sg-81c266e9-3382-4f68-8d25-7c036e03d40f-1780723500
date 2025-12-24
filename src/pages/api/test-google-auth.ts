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

    // CRITICAL: Strip ALL whitespace from base64 before decoding
    const cleanBase64 = credentialsBase64.replace(/\s/g, '');
    
    // Decode ONCE
    const credentialsJson = Buffer.from(cleanBase64, "base64").toString("utf-8");
    console.log("Decoded JSON length:", credentialsJson.length);
    
    // Parse JSON
    const credentials = JSON.parse(credentialsJson);
    console.log("Project ID:", credentials.project_id);
    console.log("Client email:", credentials.client_email);
    
    // Fix private key
    let privateKey = credentials.private_key;
    console.log("Private key type:", typeof privateKey);
    console.log("Private key length:", privateKey?.length);
    console.log("Private key first 100 chars:", privateKey?.substring(0, 100));
    
    // Remove any \r characters
    privateKey = privateKey.replace(/\r/g, '');
    
    // Check if we have literal \n or actual newlines
    const hasLiteralBackslashN = privateKey.includes('\\n');
    const hasActualNewlines = privateKey.includes('\n');
    
    console.log("Has literal \\n:", hasLiteralBackslashN);
    console.log("Has actual newlines:", hasActualNewlines);
    
    // Only replace literal \n with actual newlines if needed
    if (hasLiteralBackslashN) {
      privateKey = privateKey.replace(/\\n/g, '\n');
      console.log("✅ Replaced literal \\n with actual newlines");
    }
    
    // Remove any trailing empty lines
    privateKey = privateKey.replace(/\n+$/, '\n');
    
    const lines = privateKey.split("\n");
    console.log("Split into", lines.length, "lines");
    console.log("First line:", lines[0]);
    console.log("Second line length:", lines[1]?.length);
    console.log("Second line:", lines[1]);
    console.log("Last line:", lines[lines.length - 1]);
    
    // Print all line lengths to diagnose the issue
    console.log("\nAll line lengths:");
    lines.forEach((line, i) => {
      const warning = (i > 0 && i < lines.length - 1 && line.length !== 64 && line.length > 0) ? ' ⚠️ WRONG LENGTH' : '';
      console.log(`Line ${i + 1}: ${line.length} chars${warning}`);
      if (warning) {
        console.log(`Line ${i + 1} content: ${line}`);
        // Show character codes for the problematic line
        console.log(`Line ${i + 1} char codes:`, line.split('').map((c, idx) => `[${idx}]=${c.charCodeAt(0)}`).join(' '));
      }
    });
    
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
      private_key: privateKey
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