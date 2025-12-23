-- Create video_projects table to store all project data
CREATE TABLE video_projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Video source info
  source_url TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('youtube', 'instagram', 'tiktok')),
  
  -- Analysis data
  original_script TEXT,
  generated_script TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Style options
  image_style TEXT,
  voiceover_style TEXT,
  music TEXT,
  caption_style JSONB DEFAULT '{}'::jsonb,
  
  -- Generation status
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'analyzing', 'analyzed', 'generating', 'completed', 'error')),
  progress INTEGER DEFAULT 0,
  generation_job_id TEXT,
  output_url TEXT,
  error_message TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE video_projects ENABLE ROW LEVEL SECURITY;

-- Create policies for authenticated users
CREATE POLICY "Users can view their own projects" ON video_projects 
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own projects" ON video_projects 
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own projects" ON video_projects 
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects" ON video_projects 
  FOR DELETE USING (auth.uid() = user_id);

-- Create policies for anonymous users (optional - allows demo without auth)
CREATE POLICY "Anonymous users can view their session projects" ON video_projects 
  FOR SELECT USING (user_id IS NULL);

CREATE POLICY "Anonymous users can insert projects" ON video_projects 
  FOR INSERT WITH CHECK (user_id IS NULL);

CREATE POLICY "Anonymous users can update their projects" ON video_projects 
  FOR UPDATE USING (user_id IS NULL);

-- Create index for faster queries
CREATE INDEX idx_video_projects_user_id ON video_projects(user_id);
CREATE INDEX idx_video_projects_status ON video_projects(status);
CREATE INDEX idx_video_projects_created_at ON video_projects(created_at DESC);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_video_projects_updated_at
  BEFORE UPDATE ON video_projects
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();