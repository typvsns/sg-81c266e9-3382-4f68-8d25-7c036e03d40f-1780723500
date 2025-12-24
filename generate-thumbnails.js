const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

const styles = [
  {
    name: 'cinematic',
    prompt: 'A man and woman standing together against a city skyline at golden hour, cinematic lighting, dramatic shadows, film-like quality, professional photography, warm color grading, shallow depth of field'
  },
  {
    name: 'minimal',
    prompt: 'A man and woman standing together against a city skyline, minimal aesthetic, clean modern design, soft pastel colors, simple composition, elegant simplicity, white space'
  },
  {
    name: 'vibrant',
    prompt: 'A man and woman standing together against a city skyline at night, vibrant bold colors, neon lights, saturated hues, high energy, electric atmosphere, colorful urban scene'
  },
  {
    name: 'documentary',
    prompt: 'A man and woman standing together against a city skyline, documentary photography style, natural authentic lighting, photojournalistic, realistic street photography, candid moment'
  },
  {
    name: 'animated',
    prompt: 'A man and woman standing together against a city skyline, 3D animated style, Pixar quality rendering, cartoon aesthetic, digital art, stylized characters, colorful animation'
  },
  {
    name: 'artistic',
    prompt: 'A man and woman standing together against a city skyline, artistic painterly style, impressionist oil painting, expressive brushstrokes, creative artistic interpretation, unique artistic flair'
  }
];

async function generateThumbnail(style) {
  try {
    console.log(`Generating ${style.name} thumbnail...`);
    
    const response = await fetch('http://localhost:3000/api/replicate/generate-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: style.prompt,
        aspectRatio: '1:1',
        style: style.name
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${JSON.stringify(data)}`);
    }
    
    if (data.success && data.imageUrl) {
      console.log(`✓ Generated ${style.name}: ${data.imageUrl}`);
      
      // Download the image
      const imageResponse = await fetch(data.imageUrl);
      const buffer = await imageResponse.buffer();
      
      // Save to public folder
      const fileName = `style-${style.name}.png`;
      const filePath = path.join(__dirname, 'public', fileName);
      fs.writeFileSync(filePath, buffer);
      
      console.log(`✓ Saved ${fileName}`);
      return { name: style.name, success: true, fileName };
    } else {
      console.error(`✗ Failed to generate ${style.name}:`, data.error);
      return { name: style.name, success: false, error: data.error };
    }
  } catch (error) {
    console.error(`✗ Error generating ${style.name}:`, error.message);
    return { name: style.name, success: false, error: error.message };
  }
}

async function generateAllThumbnails() {
  console.log('Starting thumbnail generation...\n');
  
  const results = [];
  
  for (const style of styles) {
    const result = await generateThumbnail(style);
    results.push(result);
    // Wait 2 seconds between generations to avoid rate limits
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  console.log('\n=== Generation Summary ===');
  results.forEach(result => {
    if (result.success) {
      console.log(`✓ ${result.name}: ${result.fileName}`);
    } else {
      console.log(`✗ ${result.name}: ${result.error}`);
    }
  });
}

generateAllThumbnails().catch(console.error);