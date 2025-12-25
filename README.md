# Revidify - AI-Powered Video Remix Platform

Transform any video into viral content with AI-powered script rewriting, voice generation, and professional editing.

## 🚀 Features

### Video Analysis & Generation
- **Multi-Platform Support**: YouTube, YouTube Shorts, Instagram, TikTok
- **12 Art Styles**: Cinematic, Minimal, Vibrant, Documentary, Animated, Artistic, Anime, Scary, Watercolor, Pixel Art, Tattoo Flash, Classic Movie
- **11 Video Types**: History, Art, Science, Fun Facts, Motivational, How To, Travel, Life Hacks, Fitness, Fantasy, Cooking
- **8 Tone Options**: Friendly, Interesting, Formal, Educational, Funny, Inspirational, Scary
- **Flexible Duration**: 30s, 45s, 1min, 1.5min, 3min, 5min (max)

### AI-Powered Script Generation
- **500+ Viral Hooks Library**: AI-generated hooks optimized for engagement
- **6 Hook Options**: Choose from 6 AI-generated opening hooks
- **6 Script Versions**: Multiple AI-rewritten scripts to choose from
- **Custom Instructions**: Provide detailed content guidance for AI generation
- **Auto-Summarization**: Videos longer than 5 minutes automatically summarized

### Scene Creation & Customization
- **AI Image Generation**: Google Imagen, Ideogram, or Replicate integration
- **5s & 10s Animations**: State-of-the-art AI video generation
- **First Regen Free**: First image regeneration per scene is free
- **Editable Animation Prompts**: AI-suggested prompts with manual override
- **Scene-by-Scene Control**: Edit, regenerate, or animate individual scenes

### Voice & Music
- **25 ElevenLabs Voices**: Professional AI voice options with samples
- **15 Music Genres**: Background music from Suno/Udio AI
- **Custom Music Generation**: AI-generated music from text prompts
- **10 Still Image Motion Effects**: Zoom, pan, rotate effects for static images
- **6 Scene Transitions**: Fade, dissolve, slide transitions

### Caption Customization
- **8 Font Styles**: Clean Sans, Bold Impact, Elegant Serif, Modern Mono, etc.
- **Full Styling Control**: Size, weight, color, position
- **Text Effects**: Shadow and stroke with customizable settings
- **Live Preview**: Real-time caption preview

### Video Export
- **1080p Quality**: High-resolution MP4 export (H.264)
- **Multi-Aspect Ratios**: 9:16 (Vertical), 16:9 (Horizontal), 1:1 (Square)
- **8-Step Processing**: Motion, scenes, transitions, voice, music, captions, encoding, optimization
- **Real-Time Progress**: Live progress tracking during generation

## 💰 Token System

### Token Costs
| Action | Cost |
|--------|------|
| Create new video | 1 video credit |
| First image regen (per scene) | FREE |
| Additional image regen | 5 tokens |
| 5-second animation | 30 tokens |
| 10-second animation | 60 tokens |
| Regenerate voiceover | 15 tokens/min |
| Translate to language | 2 tokens |

### Credit Management
- **Monthly Rollover**: Unused videos and tokens roll over monthly
- **Balance Display**: Always visible in header (`Videos: 23 | Tokens: 847`)
- **Confirmation Dialogs**: Token costs shown before actions
- **Insufficient Balance**: Clear warnings with upgrade options

## 🗄️ Database Schema

### video_projects Table
```sql
CREATE TABLE video_projects (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    status VARCHAR(20) DEFAULT 'draft',
    
    -- Page 1: Video Input
    platform VARCHAR(50),
    source_url TEXT,
    source_transcript TEXT,
    video_dimensions VARCHAR(20),
    art_style VARCHAR(50),
    video_type VARCHAR(50),
    content_instructions TEXT,
    tone VARCHAR(50),
    target_duration INTEGER,
    
    -- Page 2: Hook & Script Selection
    hooks JSONB,
    selected_hook_index INTEGER,
    scripts JSONB,
    selected_script_index INTEGER,
    final_script TEXT,
    original_script TEXT,
    
    -- Page 3: Scene Generation
    scenes JSONB,
    
    -- Page 4: Voice, Music, Captions
    voiceover_voice VARCHAR(50),
    voiceover_audio_url TEXT,
    background_music_type VARCHAR(50),
    background_music_url TEXT,
    custom_music_prompt TEXT,
    still_image_motion VARCHAR(50) DEFAULT 'zoom_in',
    scene_transition VARCHAR(50) DEFAULT 'fade',
    caption_settings JSONB,
    
    -- Pages 5-6: Preview & Export
    preview_video_url TEXT,
    final_video_url TEXT,
    
    -- Token Tracking
    tokens_used INTEGER DEFAULT 0,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

### user_tokens Table
```sql
CREATE TABLE user_tokens (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id),
    plan_id VARCHAR(50),
    billing_cycle VARCHAR(20),
    videos_remaining INTEGER DEFAULT 0,
    videos_rollover INTEGER DEFAULT 0,
    tokens_remaining INTEGER DEFAULT 0,
    tokens_rollover INTEGER DEFAULT 0,
    billing_period_start TIMESTAMP,
    billing_period_end TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

## 🔌 API Integrations

### Required Services

| # | Purpose | Recommended Service | API Endpoint |
|---|---------|---------------------|--------------|
| 1 | Video Transcription | AssemblyAI or OpenAI Whisper | `/api/transcribe-audio` |
| 2 | AI Text Generation | OpenAI GPT-4 | `/api/ai/analyze-script`, `/api/ai/translate-script` |
| 3 | Image Generation | Google Imagen, Ideogram, or Replicate | `/api/imagen/generate-image`, `/api/ideogram/generate-image`, `/api/replicate/generate-image` |
| 4 | Video Animation | RunwayML or similar | `/api/runwayml/generate-video`, `/api/runwayml/check-status` |
| 5 | Voice Generation | ElevenLabs | `/api/elevenlabs/generate-voice` |
| 6 | Music Generation | Suno or Udio | `/api/replicate/generate-music` |
| 7 | Video Processing | FFmpeg (server-side) | Used for combining scenes, transitions, encoding |
| 8 | Still Image Motion | FFmpeg zoompan filter | Server-side processing |
| 9 | Scene Transitions | FFmpeg xfade filter | Server-side processing |

### Environment Variables Required
```bash
# OpenAI (GPT-4 for script generation)
OPENAI_API_KEY=sk-...

# ElevenLabs (Voice generation)
ELEVENLABS_API_KEY=...

# Google Imagen (Image generation - Option 1)
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json
GOOGLE_CLOUD_PROJECT=your-project-id

# Ideogram (Image generation - Option 2)
IDEOGRAM_API_KEY=...

# Replicate (Image generation - Option 3, Music generation)
REPLICATE_API_TOKEN=...

# RunwayML (Video animation)
RUNWAYML_API_KEY=...

# AssemblyAI (Audio transcription)
ASSEMBLYAI_API_KEY=...

# Supabase (Database & Auth)
NEXT_PUBLIC_SUPABASE_URL=https://...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

### API Implementation Status

#### ✅ Implemented
- `/api/youtube/fetch-video` - YouTube video fetching
- `/api/instagram/fetch-video` - Instagram video fetching
- `/api/tiktok/fetch-video` - TikTok video fetching
- `/api/transcribe-audio` - Audio transcription (stub)
- `/api/ai/analyze-script` - Script analysis & generation
- `/api/ai/translate-script` - Script translation
- `/api/elevenlabs/generate-voice` - Voice generation
- `/api/imagen/generate-image` - Google Imagen integration
- `/api/ideogram/generate-image` - Ideogram integration
- `/api/replicate/generate-image` - Replicate image generation
- `/api/replicate/generate-music` - Music generation
- `/api/runwayml/generate-video` - Video animation
- `/api/runwayml/check-status` - Animation status check
- `/api/test-integrations` - Integration testing endpoint

#### 🔧 Needs Implementation
- FFmpeg video processing (server-side)
- Video encoding and optimization
- Scene combination and transitions
- Still image motion effects
- Caption burning
- Final video export

## 📝 Implementation Notes

### Maximum Video Length
- **Output limit**: 5 minutes (300 seconds)
- **Auto-summarization**: Videos longer than 5 minutes are automatically summarized by AI to fit within the limit
- **Display**: Note shown on Page 1 near URL input

### Token & Credit Rules
1. **Monthly Rollover**: Both video credits AND tokens roll over monthly
2. **First Image Regen Free**: Per scene, not per video (subsequent regens cost 5 tokens)
3. **No Voiceover Generation Limits**: Initial voiceover is included; only regeneration costs tokens (15 tokens/min)
4. **Animation Costs**: 30 tokens for 5s, 60 tokens for 10s
5. **Translation Costs**: 2 tokens per language translation

### Script Generation
- **500+ Viral Hooks**: Built into AI prompt system
- **6 Hooks & 6 Scripts**: Always generated for selection
- **AI Model**: OpenAI GPT-4 for best results
- **Custom Instructions**: User can provide detailed content guidance

### Visual Styles
- **12 Art Styles**: Each with preview thumbnail
- **Consistent Style**: Applied across all generated images
- **Style Descriptions**: Used in image generation prompts

### Animation
- **State-of-the-Art**: Latest AI video generation technology
- **5s & 10s Options**: User chooses per scene
- **Editable Prompts**: AI-suggested, manually editable
- **Preview Replacement**: Video replaces image when animated

### Still Image Motion
- **Default**: "Zoom In" applied to all static images
- **10 Options**: Zoom In/Out, Pan Left/Right/Up/Down, Rotate CW/CCW, Diagonal moves
- **FFmpeg Implementation**: Uses zoompan filter

### Scene Transitions
- **Default**: "Fade" between all scenes
- **6 Options**: Fade, Dissolve, Slide Left/Right/Up/Down
- **Directional Moves**: All directional transitions move RIGHT in final video
- **FFmpeg Implementation**: Uses xfade filter

### Aspect Ratios
- **Vertical (9:16)**: Optimized for TikTok, Instagram Reels, YouTube Shorts
- **Horizontal (16:9)**: Standard YouTube format
- **Square (1:1)**: Instagram feed posts

### Caption Styling
- **8 Font Styles**: Each with unique font family and weight
- **Full Customization**: Size, weight, color, position, shadow, stroke
- **Live Preview**: Real-time preview of caption appearance
- **Default Position**: Bottom of screen

### Auto-Save System
- **Triggers**: Page 2, 3, 4, 5, 6
- **Debouncing**: 2 seconds after last change
- **Immediate Save**: On page navigation
- **Recovery**: "Last saved: X minutes ago" display
- **Project States**: draft, preview_ready, completed, archived

### Error Handling
- **Validation**: URL format, platform support, video availability
- **Network Resilience**: Auto-save on connection loss
- **Clear Messages**: User-friendly error descriptions
- **Recovery Options**: Resume from last saved state
- **Retry Logic**: Automatic retry for transient failures

## 🎨 UI Design Principles

### Theme Consistency
- **Dark purple/blue gradient background**
- **Card-based sections** with subtle borders
- **Cyan/teal accent colors** for selections and highlights
- **Clean, modern typography**
- **Existing step indicator style** (1-2-3-4)

### Component Styling
- **Preserve existing UI** - Do not modify current design
- **Match existing patterns** - New components follow established style
- **Consistent spacing** - Use existing spacing system
- **Accessible colors** - Maintain WCAG AA contrast ratios

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account
- API keys for required services

### Installation
```bash
# Clone the repository
git clone https://github.com/yourusername/revidify.git
cd revidify

# Install dependencies
npm install

# Copy environment variables
cp .env.local.example .env.local

# Edit .env.local with your API keys

# Run database migrations
npm run db:migrate

# Start development server
npm run dev
```

### Database Setup
```bash
# The database schema is automatically created via Supabase migrations
# Migrations are located in supabase/migrations/

# To apply migrations manually:
supabase db push
```

### Production Deployment
```bash
# Build for production
npm run build

# Start production server
npm start

# Deploy to Vercel (recommended)
vercel deploy
```

## 📚 Project Structure

```
revidify/
├── src/
│   ├── components/         # React components
│   │   ├── ui/            # shadcn/ui components
│   │   ├── VideoUrlInput.tsx
│   │   ├── HookScriptSelector.tsx
│   │   ├── ScriptEditor.tsx
│   │   ├── StyleCustomizer.tsx
│   │   ├── VideoPreview.tsx
│   │   ├── VideoGenerator.tsx
│   │   ├── TokenBalanceDisplay.tsx
│   │   ├── TokenApprovalDialog.tsx
│   │   └── ErrorBoundary.tsx
│   ├── pages/             # Next.js pages
│   │   ├── api/          # API routes
│   │   ├── auth/         # Authentication pages
│   │   ├── index.tsx     # Main app
│   │   ├── projects.tsx  # Project dashboard
│   │   └── profile.tsx   # User profile
│   ├── services/          # API service layer
│   │   ├── videoAnalysis.ts
│   │   ├── projectService.ts
│   │   ├── tokenService.ts
│   │   ├── imageGenerationService.ts
│   │   └── musicGenerationService.ts
│   ├── lib/               # Utilities
│   │   ├── validation.ts
│   │   ├── audioExtraction.ts
│   │   ├── audioExtractionServer.ts
│   │   └── errorMessages.ts
│   ├── types/             # TypeScript types
│   └── styles/            # Global styles
├── supabase/
│   └── migrations/        # Database migrations
├── public/                # Static assets
└── package.json
```

## 🧪 Testing

### Integration Testing
```bash
# Test all API integrations
curl http://localhost:3000/api/test-integrations

# Test specific integration
curl http://localhost:3000/api/test-credentials
```

### Manual Testing Checklist
- [ ] Video URL input validation
- [ ] Platform selection (YouTube, Instagram, TikTok, YouTube Shorts)
- [ ] Video dimensions selection
- [ ] All 12 art styles
- [ ] All 11 video types
- [ ] Content instructions (2000 char limit)
- [ ] All 8 tone options
- [ ] Duration selector (30s to 5min)
- [ ] Hook selection (6 options)
- [ ] Script selection (6 options)
- [ ] Scene editing
- [ ] Image generation & regeneration
- [ ] Animation (5s & 10s)
- [ ] Voice selection (25 options)
- [ ] Music selection (15 genres + custom)
- [ ] Still image motion (10 options)
- [ ] Scene transitions (6 options)
- [ ] Caption customization
- [ ] Video preview
- [ ] Final video generation
- [ ] Video download
- [ ] Project auto-save
- [ ] Project dashboard
- [ ] Token balance display
- [ ] Token approval dialogs

## 📄 License

This project is proprietary software. All rights reserved.

## 🤝 Contributing

This is a private project. Contact the maintainer for contribution guidelines.

## 📧 Support

For support, email support@revidify.com or open an issue in the repository.

---

**Built with ❤️ using Next.js, TypeScript, Supabase, and state-of-the-art AI**