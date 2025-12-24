import { GoogleAuth } from "google-auth-library";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Check environment variables
    const projectId = process.env.GOOGLE_CLOUD_PROJECT_ID;
    const location = process.env.GOOGLE_CLOUD_LOCATION;
    const credsBase64 = process.env.GOOGLE_APPLICATION_CREDENTIALS_BASE64;

    if (!projectId || !location || !credsBase64) {
      return res.status(400).json({
        success: false,
        error: "Missing Google Cloud environment variables",
        details: {
          hasProjectId: !!projectId,
          hasLocation: !!location,
          hasCredentials: !!credsBase64,
        },
      });
    }

    // Decode credentials
    let credentials;
    try {
      const credsJson = Buffer.from(credsBase64, "base64").toString("utf-8");
      credentials = JSON.parse(credsJson);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: "Failed to decode credentials",
        details: error instanceof Error ? error.message : "Unknown error",
      });
    }

    // Validate credentials structure
    const requiredFields = ["type", "project_id", "private_key", "client_email"];
    const missingFields = requiredFields.filter(
      (field) => !credentials[field]
    );

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid credentials structure",
        missingFields,
      });
    }

    // Test authentication with Vertex AI
    try {
      const auth = new GoogleAuth({
        credentials,
        scopes: ["https://www.googleapis.com/auth/cloud-platform"],
      });

      const client = await auth.getClient();
      const accessToken = await client.getAccessToken();

      if (!accessToken.token) {
        throw new Error("Failed to get access token");
      }

      // Test Imagen API endpoint
      const imagenEndpoint = `https://${location}-aiplatform.googleapis.com/v1/projects/${projectId}/locations/${location}/publishers/google/models/imagen-3.0-generate-001:predict`;

      const testResponse = await fetch(imagenEndpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          instances: [
            {
              prompt: "A test image",
            },
          ],
          parameters: {
            sampleCount: 1,
          },
        }),
      });

      const responseData = await testResponse.json();

      return res.status(200).json({
        success: true,
        message: "Google Cloud credentials are valid",
        details: {
          projectId,
          location,
          clientEmail: credentials.client_email,
          authenticationSuccess: true,
          imagenApiTest: {
            status: testResponse.status,
            statusText: testResponse.statusText,
            response: responseData,
          },
        },
      });
    } catch (authError) {
      return res.status(500).json({
        success: false,
        error: "Authentication test failed",
        details: authError instanceof Error ? authError.message : "Unknown error",
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: "Unexpected error",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}