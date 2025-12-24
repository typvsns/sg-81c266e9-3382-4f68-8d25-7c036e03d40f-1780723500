-- Add missing columns to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS bio TEXT;

-- Add missing columns to subscriptions
ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS plan_name TEXT;
ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS billing_cycle TEXT;

-- Create user_tokens table
CREATE TABLE IF NOT EXISTS user_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
  video_tokens INTEGER DEFAULT 10,
  image_tokens INTEGER DEFAULT 20,
  total_videos_generated INTEGER DEFAULT 0,
  total_images_generated INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for user_tokens
ALTER TABLE user_tokens ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user_tokens
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_tokens' AND policyname = 'Users can view own tokens') THEN
        CREATE POLICY "Users can view own tokens" ON user_tokens FOR SELECT USING (auth.uid() = user_id);
    END IF;
END $$;

-- Create function to deduct tokens safely
CREATE OR REPLACE FUNCTION deduct_user_tokens(
  p_user_id UUID,
  p_token_field TEXT,
  p_count_field TEXT,
  p_amount INTEGER
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF p_token_field = 'video_tokens' THEN
    UPDATE user_tokens
    SET video_tokens = video_tokens - p_amount,
        total_videos_generated = total_videos_generated + p_amount,
        updated_at = NOW()
    WHERE user_id = p_user_id;
  ELSIF p_token_field = 'image_tokens' THEN
    UPDATE user_tokens
    SET image_tokens = image_tokens - p_amount,
        total_images_generated = total_images_generated + p_amount,
        updated_at = NOW()
    WHERE user_id = p_user_id;
  END IF;
END;
$$;