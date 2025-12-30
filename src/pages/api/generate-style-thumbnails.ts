import type { NextApiRequest, NextApiResponse } from "next";
import Replicate from "replicate";
import fs from "fs";
import path from "path";
import https from "https";

const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN;

interface StyleConfig {
  id: string;
  name: string;
  prompt: string;
}

const styles: StyleConfig[] = [
  {
    id: "cinematic",
    name: "Cinematic",
    prompt: "A cinematic photograph of a stylish man and elegant woman standing together in front of a modern city skyline at golden hour, movie-quality lighting, dramatic composition, shallow depth of field, film grain, anamorphic lens flare, professional color grading, 8k resolution",
  },
  {
    id: "minimal",
    name: "Minimal",
    prompt: "A minimalist clean photograph of a man and woman standing in front of a simple geometric city skyline, soft pastel colors, negative space, clean lines, modern elegant aesthetic, simple composition, uncluttered, high resolution",
  },
  {
    id: "vibrant",
    name: "Vibrant",
    prompt: "A vibrant energetic photograph of a man and woman in front of a colorful city skyline, bold saturated colors, high contrast, dynamic composition, neon lights, electric atmosphere, pop art influence, 8k resolution",
  },
  {
    id: "documentary",
    name: "Documentary",
    prompt: "A documentary-style authentic photograph of a man and woman standing naturally in front of an urban cityscape, photojournalistic approach, natural lighting, candid moment, realistic textures, professional photography, high resolution",
  },
  {
    id: "animated",
    name: "Animated",
    prompt: "A 3D animated Pixar-style rendering of a man and woman characters standing in front of a stylized city skyline, smooth 3D rendering, vibrant colors, expressive characters, professional animation quality, Disney/Pixar aesthetic, 8k resolution",
  },
  {
    id: "artistic",
    name: "Artistic",
    prompt: "An artistic expressive painting of a man and woman in front of an abstract city skyline, creative brush strokes, unique artistic interpretation, vibrant colors, impressionist style, gallery-worthy art piece, high resolution",
  },
  {
    id: "anime",
    name: "Anime",
    prompt: "An anime-style illustration of a man and woman standing in front of a Japanese city skyline, bold clean lines, vibrant anime colors, manga aesthetic, professional anime art style, detailed character design, high resolution",
  },
  {
    id: "scary",
    name: "Scary",
    prompt: "A dark horror-inspired photograph of a man and woman silhouetted against an ominous city skyline at night, dramatic shadows, eerie atmosphere, horror movie aesthetic, moody lighting, unsettling composition, high resolution",
  },
  {
    id: "watercolor",
    name: "Watercolor",
    prompt: "A soft watercolor painting of a man and woman in front of a gentle city skyline, delicate brush strokes, pastel watercolor washes, dreamy artistic aesthetic, hand-painted quality, soft edges and colors, high resolution",
  },
  {
    id: "pixel-art",
    name: "Pixel Art",
    prompt: "A retro 16-bit pixel art scene of a man and woman standing in front of a pixelated city skyline, classic video game aesthetic, limited color palette, clean pixel work, nostalgic 90s gaming style, high resolution",
  },
  {
    id: "tattoo-flash",
    name: "Tattoo Flash",
    prompt: "A bold traditional tattoo flash design of a man and woman in front of a city skyline, thick black outlines, limited color palette, vintage tattoo art style, classic American traditional tattoo aesthetic, high resolution",
  },
  {
    id: "classic-movie",
    name: "Classic Movie",
    prompt: "A vintage black and white film photograph of a man and woman standing elegantly in front of a 1940s city skyline, classic Hollywood cinematography, film grain, golden age of cinema aesthetic, timeless composition, high resolution",
  },
];

async function generateImage(prompt: string): Promise<string> {
  const replicate = new Replicate({ auth: REPLICATE_API_TOKEN });

  const output = await replicate.run(
    "google/imagen-4-fast",
    {
      input: {
        prompt,
        aspect_ratio: "1:1",
        output_format: "png",
        safety_tolerance: 2,
      },
    }
  );

  if (typeof output === "string") return output;
  if (Array.isArray(output) && output.length > 0) return String(output[0]);
  if (output && typeof output === "object") return String(output);
  
  throw new Error("Unexpected output format from Replicate");
}

async function downloadImage(url: string, filepath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    https.get(url, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to download image: ${response.statusCode}`));
        return;
      }

      const fileStream = fs.createWriteStream(filepath);
      response.pipe(fileStream);

      fileStream.on("finish", () => {
        fileStream.close();
        resolve();
      });

      fileStream.on("error", (err) => {
        fs.unlink(filepath, () => {});
        reject(err);
      });
    }).on("error", reject);
  });
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!REPLICATE_API_TOKEN) {
    return res.status(500).json({ error: "Replicate API token not configured" });
  }

  try {
    const results: Array<{ id: string; name: string; status: string; path?: string; error?: string }> = [];

    for (const style of styles) {
      try {
        console.log(`Generating ${style.name}...`);
        
        const imageUrl = await generateImage(style.prompt);
        const publicPath = path.join(process.cwd(), "public", `style-${style.id}.png`);
        
        await downloadImage(imageUrl, publicPath);
        
        results.push({
          id: style.id,
          name: style.name,
          status: "success",
          path: `/style-${style.id}.png`,
        });
        
        console.log(`✅ ${style.name} saved`);
      } catch (error) {
        console.error(`❌ Error generating ${style.name}:`, error);
        results.push({
          id: style.id,
          name: style.name,
          status: "error",
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    return res.status(200).json({
      message: "Style thumbnail generation complete",
      results,
    });
  } catch (error) {
    console.error("Error in style thumbnail generation:", error);
    return res.status(500).json({
      error: "Failed to generate style thumbnails",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}