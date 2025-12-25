/**
 * Generate Style Preview Images Script
 * 
 * This script generates all 12 visual aesthetic style preview images
 * and uploads them to Supabase Storage.
 * 
 * Usage: node generate-style-previews.js
 * 
 * Make sure to set these environment variables in .env.local:
 * - REPLICATE_API_KEY
 * - NEXT_PUBLIC_SUPABASE_URL
 * - NEXT_PUBLIC_SUPABASE_ANON_KEY
 */

require('dotenv').config({ path: '.env.local' });
const fs = require('fs');
const path = require('path');
const https = require('https');

const STYLES = [
  {
    id: "cinematic",
    name: "Cinematic",
    prompt: "Cinematic film photography style, a man and a woman standing together with a modern city skyline in the background, dramatic lighting, shallow depth of field, film grain, professional cinematography, golden hour lighting, bokeh, movie poster quality"
  },
  {
    id: "minimal",
    name: "Minimal",
    prompt: "Minimalist clean design, a man and a woman standing together with a simplified city skyline in the background, simple shapes, limited color palette, clean lines, negative space, modern minimalist aesthetic, subtle shadows, geometric architecture"
  },
  {
    id: "vibrant",
    name: "Vibrant",
    prompt: "Vibrant and colorful pop art style, a man and a woman standing together with a bright colorful city skyline in the background, saturated colors, high contrast, energetic composition, bold color blocks, vivid hues, eye-catching visual impact"
  },
  {
    id: "documentary",
    name: "Documentary",
    prompt: "Documentary photography style, a man and a woman standing together with an urban city skyline in the background, natural lighting, photojournalistic approach, authentic moment, realistic colors, street photography aesthetic, candid composition"
  },
  {
    id: "animated",
    name: "Animated",
    prompt: "3D animated Pixar/Disney style, a stylized man and woman characters standing together with a cartoon city skyline in the background, smooth textures, vibrant cartoon colors, character animation style, friendly and appealing design, rendered animation quality"
  },
  {
    id: "artistic",
    name: "Artistic",
    prompt: "Artistic oil painting style, a man and a woman standing together with an impressionist city skyline in the background, visible brush strokes, rich textures, expressive colors, fine art quality, painterly technique, museum-worthy composition"
  },
  {
    id: "anime",
    name: "Anime",
    prompt: "Japanese anime style, a man and a woman with detailed anime features standing together with a stylized city skyline in the background, bold clean lines, vibrant anime colors, cel-shaded look, manga-inspired aesthetic, sharp details, dramatic anime lighting"
  },
  {
    id: "scary",
    name: "Scary",
    prompt: "Dark horror movie style, a man and a woman standing together with an ominous gothic city skyline in the background, dramatic shadows, desaturated colors with red accents, fog and mist, eerie atmosphere, horror film cinematography, haunting mood"
  },
  {
    id: "watercolor",
    name: "Watercolor",
    prompt: "Soft watercolor painting style, a man and a woman standing together with a dreamy watercolor city skyline in the background, flowing paint effects, soft edges, translucent layers, pastel color palette, artistic paper texture, gentle washes"
  },
  {
    id: "pixel-art",
    name: "Pixel Art",
    prompt: "Retro 16-bit pixel art style, a pixelated man and woman characters standing together with a pixel art city skyline in the background, limited color palette, visible pixels, retro video game aesthetic, dithering effects, nostalgic 90s gaming look"
  },
  {
    id: "tattoo-flash",
    name: "Tattoo Flash",
    prompt: "Traditional tattoo flash art style, a man and a woman in bold traditional tattoo design standing together with a stylized city skyline in the background, thick black outlines, limited bold colors, classic American traditional tattoo aesthetic, vintage tattoo parlor style"
  },
  {
    id: "classic-movie",
    name: "Classic Movie",
    prompt: "Vintage 1950s film noir style, a man and a woman in classic attire standing together with a black and white city skyline in the background, film grain, high contrast lighting, golden age Hollywood cinematography, vintage movie aesthetic, noir atmosphere"
  }
];

async function downloadImage(url, filepath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filepath);
    https.get(url, (response) => {
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(filepath, () => {});
      reject(err);
    });
  });
}

async function generateStylePreview(style) {
  console.log(`\n🎨 Generating ${style.name} style preview...`);
  
  try {
    const response = await fetch('http://localhost:3000/api/replicate/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: style.prompt,
        aspectRatio: '16:9',
        outputFormat: 'png'
      })
    });

    const data = await response.json();
    
    if (!data.imageUrl) {
      throw new Error('No image URL returned');
    }

    console.log(`✅ Generated ${style.name}: ${data.imageUrl}`);
    
    // Download image locally first
    const localPath = path.join(__dirname, 'public', `style-${style.id}.png`);
    await downloadImage(data.imageUrl, localPath);
    console.log(`💾 Downloaded to ${localPath}`);

    // Upload to Supabase Storage
    const uploadResponse = await fetch('http://localhost:3000/api/upload-to-storage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filePath: localPath,
        bucketPath: `style-previews/style-${style.id}.png`
      })
    });

    const uploadData = await uploadResponse.json();
    
    if (uploadData.success) {
      console.log(`☁️ Uploaded to Supabase Storage: ${uploadData.publicUrl}`);
    } else {
      console.log(`⚠️ Upload to Storage failed, but local file saved`);
    }

    return data.imageUrl;
  } catch (error) {
    console.error(`❌ Error generating ${style.name}:`, error.message);
    throw error;
  }
}

async function generateAllPreviews() {
  console.log('🚀 Starting style preview generation...');
  console.log(`📝 Generating ${STYLES.length} style previews\n`);

  const results = [];

  for (const style of STYLES) {
    try {
      const imageUrl = await generateStylePreview(style);
      results.push({ style: style.name, success: true, url: imageUrl });
      
      // Wait 2 seconds between generations to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (error) {
      results.push({ style: style.name, success: false, error: error.message });
    }
  }

  console.log('\n\n📊 Generation Summary:');
  console.log('='.repeat(50));
  
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  
  console.log(`✅ Successful: ${successful}/${STYLES.length}`);
  console.log(`❌ Failed: ${failed}/${STYLES.length}`);
  
  if (failed > 0) {
    console.log('\nFailed styles:');
    results.filter(r => !r.success).forEach(r => {
      console.log(`  - ${r.style}: ${r.error}`);
    });
  }

  console.log('\n✨ Generation complete!');
}

// Run the script
if (require.main === module) {
  generateAllPreviews().catch(console.error);
}

module.exports = { generateAllPreviews, STYLES };