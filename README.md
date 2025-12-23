# ClipPost - AI Video Transformation Platform

Transform videos from YouTube, Instagram, and TikTok into engaging new content with AI-powered script analysis and customizable styling.

## Features

- **Video URL Analysis**: Paste URLs from YouTube, Instagram, or TikTok
- **AI Script Extraction**: Automatically extract and improve video scripts
- **Script Editing**: Review and customize generated scripts
- **Style Customization**: Choose from multiple image styles, voiceover options, music, and caption settings
- **Video Generation**: Generate new videos with your customized settings
- **Interactive Timeline**: Navigate back to previous steps to make changes

## Getting Started

### Prerequisites

- Node.js 18+ installed
- API keys for video generation services (see `.env.local.example`)

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Copy `.env.local.example` to `.env.local` and add your API keys:
```bash
cp .env.local.example .env.local
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## API Integration

The platform includes API endpoints ready for integration with third-party services:

### Video Analysis (`/api/analyze-video`)
Currently returns mock data. Integrate with:
- OpenAI API for script extraction and improvement
- YouTube Data API for video metadata
- Custom ML models for content analysis

### Video Generation (`/api/generate-video`)
Queues video generation jobs. Integrate with:
- **RunwayML Gen-2**: AI-powered video generation
- **ElevenLabs**: AI voiceovers with natural speech
- **D-ID**: Talking head video creation
- **Synthesia**: AI avatar videos
- Custom video editing pipelines

### Generation Status (`/api/generate-video/status`)
Polls job status. Requires:
- Database or queue system (Redis, PostgreSQL, etc.)
- Webhook handling from video generation services

## Technology Stack

- **Framework**: Next.js 15 (Pages Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Icons**: Lucide React

## Project Structure

```
src/
├── components/         # React components
│   ├── ui/            # shadcn/ui components
│   ├── VideoUrlInput.tsx
│   ├── ScriptEditor.tsx
│   ├── StyleCustomizer.tsx
│   └── VideoGenerator.tsx
├── pages/
│   ├── api/           # API routes
│   │   ├── analyze-video.ts
│   │   ├── generate-video.ts
│   │   └── generate-video/status.ts
│   └── index.tsx      # Main page
├── services/          # API service functions
│   ├── videoAnalysis.ts
│   └── videoGeneration.ts
├── types/            # TypeScript type definitions
└── styles/           # Global styles
```

## Customization

### Adding New Image Styles
Edit `src/types/index.ts` to add new `ImageStyle` options, then update `src/components/StyleCustomizer.tsx` to include them in the UI.

### Adding New Voiceover Styles
Similar to image styles, update the `VoiceoverStyle` type and StyleCustomizer component.

### Custom Video Generation Logic
Implement your video generation pipeline in `src/pages/api/generate-video.ts`. The current implementation provides a template for integration with external services.

## Deployment

Deploy to Vercel with one click using the Softgen interface, or manually:

```bash
npm run build
npm run start
```

## Environment Variables

See `.env.local.example` for required environment variables. You'll need API keys for:
- Video analysis services
- AI video generation platforms
- Voiceover generation services
- Database/queue systems (optional)

## Contributing

This is a Softgen-generated project. Feel free to customize and extend functionality as needed.

## License

MIT