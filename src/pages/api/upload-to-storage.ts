import type { NextApiRequest, NextApiResponse } from "next";
import { uploadToStorage } from "@/services/storageService";
import fs from "fs";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { filePath, bucketPath } = req.body;

    if (!filePath || !bucketPath) {
      return res.status(400).json({ error: "Missing filePath or bucketPath" });
    }

    // Read file from local path
    const fileBuffer = fs.readFileSync(filePath);
    const fileName = bucketPath.split('/').pop() || 'file.png';

    // Create a File object from buffer
    const file = new File([fileBuffer], fileName, { type: 'image/png' });

    // Upload to Supabase Storage
    const result = await uploadToStorage(file, bucketPath, "general");

    if (result.success && result.publicUrl) {
      return res.status(200).json({
        success: true,
        publicUrl: result.publicUrl
      });
    } else {
      return res.status(500).json({
        success: false,
        error: result.error || "Upload failed"
      });
    }
  } catch (error) {
    console.error("Upload to storage error:", error);
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error"
    });
  }
}