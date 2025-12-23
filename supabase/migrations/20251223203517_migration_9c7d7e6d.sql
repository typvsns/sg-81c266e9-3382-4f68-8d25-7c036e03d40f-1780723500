-- Add scenes column to video_projects table
ALTER TABLE video_projects 
ADD COLUMN IF NOT EXISTS scenes JSONB;