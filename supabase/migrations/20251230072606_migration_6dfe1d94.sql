-- Add tokens column to user_tokens table
ALTER TABLE user_tokens 
ADD COLUMN IF NOT EXISTS tokens INTEGER DEFAULT 0;

-- Migrate existing tokens (optional, but good for consistency)
UPDATE user_tokens 
SET tokens = COALESCE(video_tokens, 0) + COALESCE(image_tokens, 0)
WHERE tokens = 0;

-- Also add tokens column to token_usage if needed, but it seems to have tokens_used already which is generic.