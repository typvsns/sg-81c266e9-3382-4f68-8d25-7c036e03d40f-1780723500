# Revidify - AI-Powered Video Remix Platform

Transform any video into viral content with AI-powered editing, voiceovers, and animations.

## Features

### 🎬 Video Analysis & Import
- Support for YouTube, Instagram, TikTok, and direct uploads
- Automatic transcription and content analysis
- Smart summarization for videos over 5 minutes

### ✍️ AI Script Generation
- 500+ viral hook templates
- 6 unique script variations per video
- Tone customization (Friendly, Educational, Funny, Scary, etc.)
- Target duration control (30s - 5min)

### 🎨 Visual Customization
- 12 art styles: Cinematic, Minimal, Vibrant, Documentary, Animated, Artistic, Anime, Scary, Watercolor, Pixel Art, Tattoo Flash, Classic Movie
- AI image generation for each scene
- Scene animation (5s/10s clips)
- Still image motion effects (Zoom, Pan, Cinematic)
- 6 transition styles (Fade, Slide, Cube, Flip, Wipe)

### 🎙️ Professional Audio
- 25 ElevenLabs voices with previews
- 15 background music genres
- AI-generated custom music
- Voiceover regeneration
- Multi-language translation support

### 📝 Advanced Captions
- 8 font styles with live preview
- Customizable size, weight, color, position
- Text shadow and stroke controls
- Real-time caption preview

### 💎 Token System
- Video credits and token-based actions
- Monthly rollover for unused credits
- Transparent pricing:
  - Create video: 1 video credit
  - First image regen: FREE
  - Additional regen: 5 tokens
  - 5s animation: 30 tokens
  - 10s animation: 60 tokens
  - Voiceover regen: 15 tokens/min
  - Translation: 2 tokens

### 📁 Project Management
- Auto-save at every step
- Project dashboard with status tracking
- Continue editing anytime
- Download in 1080p MP4
- Duplicate and archive projects

## Tech Stack

- **Frontend**: Next.js 15, React 18, TypeScript
- **UI**: Tailwind CSS, Shadcn/UI
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **AI Services**:
  - Video transcription: AssemblyAI/Whisper
  - Text generation: OpenAI GPT-4
  - Image generation: Google Imagen/Stability AI
  - Video animation: State-of-the-art AI video
  - Voice: ElevenLabs
  - Music: Suno/Udio
- **Video Processing**: FFmpeg

## Database Schema

### `video_projects` Table
Stores all project data across 6 pages:
- Platform and source information
- Transcription and analysis results
- Hooks and script variations
- Scene data with images/animations
- Voice, music, and style settings
- Preview and final video URLs
- Token usage tracking

### `user_tokens` Table
Manages user balances:
- Video credits and tokens
- Monthly rollover tracking
- Billing period management
- Transaction history

### `token_transactions` Table
Complete audit trail:
- Action type and cost
- Balance before/after
- Metadata and timestamps

## Getting Started

### Prerequisites
- Node.js 18+
- Supabase account
- API keys for integrations

### Installation

```bash
# Clone repository
git clone https://github.com/yourusername/revidify.git
cd revidify

# Install dependencies
npm install

# Configure environment variables
cp .env.local.example .env.local
# Add your API keys to .env.local

# Run database migrations
npm run db:migrate

# Start development server
npm run dev
```

### Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# OpenAI
OPENAI_API_KEY=your_openai_key

# ElevenLabs
ELEVENLABS_API_KEY=your_elevenlabs_key

# Google Imagen (or Stability AI)
GOOGLE_AI_API_KEY=your_google_key

# Video Animation API
VIDEO_ANIMATION_API_KEY=your_video_api_key

# Music Generation
MUSIC_API_KEY=your_music_key

# AssemblyAI (or Whisper)
ASSEMBLYAI_API_KEY=your_assemblyai_key
```

## Project Structure

```
src/
├── components/
│   ├── VideoUrlInput.tsx          # Page 1: Video import
│   ├── HookScriptSelector.tsx     # Page 2: Hook/script selection
│   ├── ScriptEditor.tsx           # Page 3: Scene editing
│   ├── StyleCustomizer.tsx        # Page 4: Voice/music/captions
│   ├── VideoPreview.tsx           # Page 5: Preview
│   ├── VideoGenerator.tsx         # Page 6: Export
│   ├── TokenBalanceDisplay.tsx    # Token balance widget
│   ├── TokenApprovalDialog.tsx    # Token confirmation
│   └── ErrorBoundary.tsx          # Error handling
├── pages/
│   ├── index.tsx                  # Main workflow
│   ├── projects.tsx               # Project dashboard
│   ├── profile.tsx                # User settings
│   └── api/                       # API routes
├── services/
│   ├── projectService.ts          # Project CRUD
│   ├── tokenService.ts            # Token management
│   ├── videoAnalysis.ts           # Video processing
│   └── authService.ts             # Authentication
├── lib/
│   ├── validation.ts              # URL/input validation
│   ├── audioExtraction.ts         # Audio utilities
│   └── errorMessages.ts           # Error handling
└── types/
    └── index.ts                   # TypeScript definitions
```

## Key Features Implementation

### Auto-Save System
Projects auto-save at Pages 2-6 with:
- 2-second debounce on changes
- Immediate save on navigation
- "Last saved" timestamp display
- Recovery on connection loss

### Token Confirmation Flow
1. User initiates token-consuming action
2. Dialog shows cost and balance
3. Confirm → deduct tokens → execute
4. Insufficient balance → upgrade prompt

### Video Processing Pipeline
1. Extract audio from source
2. Transcribe with AI
3. Generate hooks and scripts
4. Create scene images
5. Apply motion/animations
6. Mix voiceover and music
7. Burn captions
8. Encode final video

### Error Recovery
- Auto-save preserves work
- Resume from last checkpoint
- Clear error messages
- Retry mechanisms
- Network status monitoring

## API Endpoints

### Analysis
- `POST /api/analyze-video` - Process video URL
- `POST /api/transcribe-audio` - Audio to text

### Generation
- `POST /api/ai/analyze-script` - Generate hooks/scripts
- `POST /api/imagen/generate-image` - Create scene images
- `POST /api/replicate/generate-image` - Alternative image gen
- `POST /api/runwayml/generate-video` - Scene animations
- `POST /api/elevenlabs/generate-voice` - Voiceover
- `POST /api/replicate/generate-music` - Background music

### Processing
- `POST /api/generate-video` - Combine elements
- `GET /api/generate-video/status` - Check progress

### Fetching
- `POST /api/youtube/fetch-video` - YouTube data
- `POST /api/instagram/fetch-video` - Instagram data
- `POST /api/tiktok/fetch-video` - TikTok data

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- GitHub Issues: [github.com/yourusername/revidify/issues](https://github.com/yourusername/revidify/issues)
- Email: support@revidify.com
- Discord: [discord.gg/revidify](https://discord.gg/revidify)

## Acknowledgments

- ElevenLabs for voice synthesis
- OpenAI for GPT-4
- Google for Imagen
- Supabase for backend infrastructure
- Shadcn/UI for component library

---

Built with ❤️ by the Revidify Team