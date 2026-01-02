import type { NextApiRequest, NextApiResponse } from "next";
import { generateImage } from "@/services/imageGenerationService";
import { uploadImageFromUrl } from "@/services/storageService";

const STYLES = [
  {
    name: "Cinematic",
    prompt: "Cinematic movie scene, a man and woman standing together with a modern city skyline in the background, dramatic lighting, film grain, anamorphic lens flare, professional color grading, 8K resolution",
  },
  {
    name: "Minimal",
    prompt: "Minimalist design, a man and woman standing together with a clean city skyline in the background, simple composition, neutral colors, clean lines, negative space, modern aesthetic",
  },
  {
    name: "Vibrant",
    prompt: "Vibrant and colorful scene, a man and woman standing together with a bright city skyline in the background, saturated colors, high contrast, energetic mood, vivid hues, pop art inspired",
  },
  {
    name: "Documentary",
    prompt: "Documentary photography style, a man and woman standing together with a realistic city skyline in the background, natural lighting, photojournalistic approach, authentic moment, 35mm film look",
  },
  {
    name: "Animated",
    prompt: "3D animated style, a man and woman standing together with a stylized city skyline in the background, Pixar-style rendering, smooth textures, vibrant colors, cartoon aesthetic, high quality CGI",
  },
  {
    name: "Artistic",
    prompt: "Fine art painting style, a man and woman standing together with an impressionist city skyline in the background, painterly brushstrokes, artistic interpretation, museum quality, expressive colors",
  },
  {
    name: "Anime",
    prompt: "Japanese anime style, a man and woman standing together with a detailed city skyline in the background, bold outlines, vibrant colors, dynamic composition, manga-inspired, studio quality animation",
  },
  {
    name: "Scary",
    prompt: "Dark horror atmosphere, a man and woman standing together with an ominous city skyline in the background, dramatic shadows, eerie fog, gothic mood, cinematic horror lighting, mysterious ambiance",
  },
  {
    name: "Watercolor",
    prompt: "Soft watercolor painting, a man and woman standing together with a dreamy city skyline in the background, gentle washes, flowing colors, artistic paper texture, hand-painted aesthetic, delicate details",
  },
  {
    name: "Pixel Art",
    prompt: "Retro 16-bit pixel art style, a man and woman standing together with a pixelated city skyline in the background, limited color palette, nostalgic video game aesthetic, crisp pixels, isometric view",
  },
  {
    name: "Tattoo Flash",
    prompt: "Traditional tattoo flash art style, a man and woman standing together with a bold city skyline in the background, thick black outlines, solid colors, classic tattoo aesthetic, vintage design",
  },
  {
    name: "Classic Movie",
    prompt: "Vintage 1950s cinema style, a man and woman standing together with a classic city skyline in the background, film grain, retro color palette, old Hollywood glamour, nostalgic atmosphere, golden age of cinema",
  },
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const results = [];

    for (const style of STYLES) {
      console.log(`Generating ${style.name} style preview...`);

      // Generate image with proper options object
      const imageResult = await generateImage({
        prompt: style.prompt,
        width: 1024,
        height: 576,
        model: "imagen-3.0-generate-001",
      });

      if (!imageResult.success || !imageResult.imageUrl) {
        console.error(`Failed to generate ${style.name}:`, imageResult.error);
        results.push({
          style: style.name,
          success: false,
          error: imageResult.error,
        });
        continue;
      }

      try {
        // Upload to Supabase Storage
        const filename = `style-previews/style-${style.name.toLowerCase().replace(/\s+/g, "-")}.png`;
        const uploadResult = await uploadImageFromUrl(
          imageResult.imageUrl,
          filename,
          "general"
        );

        console.log(`✅ ${style.name} uploaded: ${uploadResult.publicUrl}`);
        results.push({
          style: style.name,
          success: true,
          url: uploadResult.publicUrl,
        });
      } catch (err) {
        console.error(`Failed to upload ${style.name}:`, err);
        results.push({
          style: style.name,
          success: false,
          error: err instanceof Error ? err.message : "Upload failed",
        });
      }
    }

    return res.status(200).json({
      success: true,
      results,
      message: "Style preview generation complete",
    });
  } catch (error) {
    console.error("Style preview generation error:", error);
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}