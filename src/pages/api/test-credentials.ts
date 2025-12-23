import type { NextApiRequest, NextApiResponse } from "next";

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
    
    // Parse JSON
    const credentials = JSON.parse(credentialsJson);
    
    // Check structure
    const info = {
      hasProjectId: !!credentials.project_id,
      hasClientEmail: !!credentials.client_email,
      hasPrivateKey: !!credentials.private_key,
      privateKeyLength: credentials.private_key?.length || 0,
      privateKeyStart: credentials.private_key?.substring(0, 50) || "",
      privateKeyEnd: credentials.private_key?.substring(credentials.private_key?.length - 50) || "",
      hasBeginHeader: credentials.private_key?.includes("-----BEGIN"),
      hasEndHeader: credentials.private_key?.includes("-----END"),
      hasBackslashN: credentials.private_key?.includes("\\n"),
      hasRealNewline: credentials.private_key?.includes("\n"),
    };
    
    return res.status(200).json(info);
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}