import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const apiKey = process.env.RAPIDAPI_KEY;
  
  return res.status(200).json({
    hasKey: !!apiKey,
    keyLength: apiKey?.length || 0,
    keyPrefix: apiKey?.substring(0, 10) || "none",
    allEnvKeys: Object.keys(process.env).filter(k => k.includes("RAPID"))
  });
}