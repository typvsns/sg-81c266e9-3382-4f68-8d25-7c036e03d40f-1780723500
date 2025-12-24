import type { NextApiRequest, NextApiResponse } from "next";
import { GoogleAuth } from "google-auth-library";
import { createPrivateKey } from "crypto";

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
    
    // Remove any \r characters
    privateKey = privateKey.replace(/\r/g, '');
    
    // Check if we have literal \n or actual newlines
    const hasLiteralBackslashN = privateKey.includes('\\n');
    
    console.log("Has literal \\n:", hasLiteralBackslashN);
    
    // Only replace literal \n with actual newlines if needed
    if (hasLiteralBackslashN) {
      privateKey = privateKey.replace(/\\n/g, '\n');
      console.log("✅ Replaced literal \\n with actual newlines");
    }
    
    // Remove any trailing empty lines
    privateKey = privateKey.replace(/\n+$/, '\n');
    
    // Reconstruct key with proper line lengths
    const lines = privateKey.split('\n');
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
      
      console.log("Header:", header);
      console.log("Footer:", footer);
      
      // Extract all body content (everything between header and footer)
      const bodyLines = lines.slice(1, -1).filter(line => 
        line.trim() !== '' && 
        !line.includes('END PRIVATE KEY') && 
        !line.includes('BEGIN PRIVATE KEY')
      );
      const bodyContent = bodyLines.join('');
      
      console.log("Body content length:", bodyContent.length);
      
      // Reconstruct with exactly 64 chars per line
      const reconstructedBody: string[] = [];
      for (let i = 0; i < bodyContent.length; i += 64) {
        reconstructedBody.push(bodyContent.substring(i, i + 64));
      }
      
      console.log("Reconstructed body lines:", reconstructedBody.length);
      
      // Reassemble the key with proper footer
      privateKey = [header, ...reconstructedBody, footer].join('\n');
    }
    
    const finalLines = privateKey.split('\n');
    console.log("\n✅ Final key structure:");
    console.log("Total lines:", finalLines.length);
    console.log("First line:", finalLines[0]);
    console.log("Last line:", finalLines[finalLines.length - 1]);
    
    // Print all line lengths
    console.log("\nAll line lengths:");
    finalLines.forEach((line, i) => {
      const warning = (i > 0 && i < finalLines.length - 1 && line.length !== 64 && line.length > 0) ? ' ⚠️ WRONG LENGTH' : '';
      console.log(`Line ${i + 1}: ${line.length} chars${warning}`);
    });
    
    // Check for hidden characters in the first few lines
    console.log("\n🔍 Hex inspection of first 3 lines:");
    for (let i = 0; i < Math.min(3, finalLines.length); i++) {
      const line = finalLines[i];
      const hexBytes = Array.from(line).map((c: string) => c.charCodeAt(0).toString(16).padStart(2, '0')).join(' ');
      console.log(`Line ${i + 1} hex (first 50 bytes):`, hexBytes.substring(0, 150));
    }
    
    // Check footer
    console.log("\n🔍 Footer hex:");
    const footerLine = finalLines[finalLines.length - 1];
    const footerHex = Array.from(footerLine).map((c: string) => c.charCodeAt(0).toString(16).padStart(2, '0')).join(' ');
    console.log(`Footer: "${footerLine}"`);
    console.log(`Footer hex:`, footerHex);
    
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
      type: credentials.type,
      project_id: credentials.project_id,
      private_key_id: credentials.private_key_id,
      private_key: privateKey,
      client_email: credentials.client_email,
      client_id: credentials.client_id,
      auth_uri: credentials.auth_uri,
      token_uri: credentials.token_uri,
      auth_provider_x509_cert_url: credentials.auth_provider_x509_cert_url,
      client_x509_cert_url: credentials.client_x509_cert_url,
      universe_domain: credentials.universe_domain
    };
    
    console.log("\nFinal credentials structure:");
    console.log("- Has private_key:", !!fixedCredentials.private_key);
    console.log("- Private key starts with:", fixedCredentials.private_key.substring(0, 30));
    console.log("- Private key ends with:", fixedCredentials.private_key.substring(fixedCredentials.private_key.length - 30));
    
    // Try to authenticate
    console.log("\nAttempting authentication...");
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