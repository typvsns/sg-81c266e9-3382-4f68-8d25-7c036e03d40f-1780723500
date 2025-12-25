-- Create enhanced video_projects table with all Page 1-6 data
CREATE TABLE IF NOT EXISTS video_projects_enhanced (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'analyzing', 'analyzed', 'editing', 'generating', 'preview_ready', 'completed', 'failed', 'error', 'archived')),
    
    -- Page 1: Video Input & Settings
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
    
    -- Page 3: Scenes
    scenes JSONB,
    
    -- Page 4: Voice, Music & Style
    voiceover_voice VARCHAR(50),
    voiceover_audio_url TEXT,
    background_music_type VARCHAR(50),
    background_music_url TEXT,
    custom_music_prompt TEXT,
    still_image_motion VARCHAR(50) DEFAULT 'zoom-in',
    scene_transition VARCHAR(50) DEFAULT 'fade',
    caption_settings JSONB,
    
    -- Pages 5-6: Preview & Export
    preview_video_url TEXT,
    final_video_url TEXT,
    generation_status_message TEXT,
    
    -- Legacy fields for backward compatibility
    generated_script TEXT,
    metadata JSONB,
    image_style VARCHAR(50),
    voiceover_style VARCHAR(50),
    music VARCHAR(50),
    caption_style JSONB,
    aspect_ratio VARCHAR(20),
    progress INTEGER DEFAULT 0,
    generation_job_id TEXT,
    output_url TEXT,
    error_message TEXT,
    
    -- Video metadata
    video_title TEXT,
    video_description TEXT,
    video_duration TEXT,
    video_thumbnail TEXT,
    
    -- Token tracking
    tokens_used INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE video_projects_enhanced ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own projects" ON video_projects_enhanced
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own projects" ON video_projects_enhanced
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own projects" ON video_projects_enhanced
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects" ON video_projects_enhanced
    FOR DELETE USING (auth.uid() = user_id);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_video_projects_enhanced_user_id ON video_projects_enhanced(user_id);
CREATE INDEX IF NOT EXISTS idx_video_projects_enhanced_status ON video_projects_enhanced(status);
CREATE INDEX IF NOT EXISTS idx_video_projects_enhanced_created_at ON video_projects_enhanced(created_at DESC);

-- Update timestamp trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_video_projects_enhanced_updated_at
    BEFORE UPDATE ON video_projects_enhanced
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Add columns to profiles table for user billing
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS plan_id VARCHAR(50);
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS billing_cycle VARCHAR(20);
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS videos_remaining INTEGER DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS videos_rollover INTEGER DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS tokens_remaining INTEGER DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS tokens_rollover INTEGER DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS billing_period_start TIMESTAMP WITH TIME ZONE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS billing_period_end TIMESTAMP WITH TIME ZONE;