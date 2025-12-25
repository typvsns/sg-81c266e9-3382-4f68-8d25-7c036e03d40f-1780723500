-- Ensure the enhanced video projects table exists with all required columns
CREATE TABLE IF NOT EXISTS video_projects_enhanced (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  status VARCHAR(20) DEFAULT 'draft',
  
  -- Page 1
  platform VARCHAR(50),
  source_url TEXT,
  source_transcript TEXT,
  video_dimensions VARCHAR(20),
  art_style VARCHAR(50),
  video_type VARCHAR(50),
  content_instructions TEXT,
  tone VARCHAR(50),
  target_duration INTEGER,
  
  -- Page 2
  hooks JSONB,
  selected_hook_index INTEGER,
  scripts JSONB,
  selected_script_index INTEGER,
  final_script TEXT,
  original_script TEXT,
  
  -- Page 3
  scenes JSONB,
  
  -- Page 4
  voiceover_voice VARCHAR(50),
  voiceover_audio_url TEXT,
  background_music_type VARCHAR(50),
  background_music_url TEXT,
  custom_music_prompt TEXT,
  still_image_motion VARCHAR(50) DEFAULT 'zoom_in',
  scene_transition VARCHAR(50) DEFAULT 'fade',
  caption_settings JSONB,
  
  -- Pages 5-6
  preview_video_url TEXT,
  final_video_url TEXT,
  generation_job_id TEXT,
  generation_status_message TEXT,
  
  -- Meta
  tokens_used INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE video_projects_enhanced ENABLE ROW LEVEL SECURITY;

-- Create policies if they don't exist (using DO block to avoid errors if they do)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'video_projects_enhanced' AND policyname = 'Users can view their own projects'
    ) THEN
        CREATE POLICY "Users can view their own projects" ON video_projects_enhanced FOR SELECT USING (auth.uid() = user_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'video_projects_enhanced' AND policyname = 'Users can insert their own projects'
    ) THEN
        CREATE POLICY "Users can insert their own projects" ON video_projects_enhanced FOR INSERT WITH CHECK (auth.uid() = user_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'video_projects_enhanced' AND policyname = 'Users can update their own projects'
    ) THEN
        CREATE POLICY "Users can update their own projects" ON video_projects_enhanced FOR UPDATE USING (auth.uid() = user_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'video_projects_enhanced' AND policyname = 'Users can delete their own projects'
    ) THEN
        CREATE POLICY "Users can delete their own projects" ON video_projects_enhanced FOR DELETE USING (auth.uid() = user_id);
    END IF;
END
$$;