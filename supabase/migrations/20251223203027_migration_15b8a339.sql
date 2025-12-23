-- Add aspect_ratio column to video_projects table
ALTER TABLE video_projects 
ADD COLUMN IF NOT EXISTS aspect_ratio TEXT CHECK (aspect_ratio IN ('16:9', '9:16', '1:1', '4:5', '4:3'));