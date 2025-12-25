-- Step 1: Create user_role enum type
CREATE TYPE user_role AS ENUM ('FREE', 'STARTER', 'PRO', 'ENTERPRISE', 'ADMIN');

-- Step 2: Add user_role column to profiles table
ALTER TABLE profiles 
ADD COLUMN user_role user_role DEFAULT 'FREE' NOT NULL;

-- Step 3: Create subscription_plans reference table
CREATE TABLE subscription_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_name text NOT NULL UNIQUE,
  user_role user_role NOT NULL,
  monthly_video_tokens integer NOT NULL,
  monthly_image_tokens integer NOT NULL,
  monthly_price_usd decimal(10,2) NOT NULL,
  yearly_price_usd decimal(10,2) NOT NULL,
  features jsonb DEFAULT '[]'::jsonb,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Step 4: Enable RLS on subscription_plans
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;

-- Step 5: Create RLS policies for subscription_plans (read-only for all users)
CREATE POLICY "Anyone can view subscription plans"
  ON subscription_plans FOR SELECT
  USING (true);

-- Step 6: Insert default subscription plans
INSERT INTO subscription_plans (plan_name, user_role, monthly_video_tokens, monthly_image_tokens, monthly_price_usd, yearly_price_usd, features) VALUES
('Free', 'FREE', 2, 10, 0.00, 0.00, 
  '["2 video generations per month", "10 image generations per month", "Basic video styles", "Community support"]'::jsonb),

('Starter', 'STARTER', 10, 50, 19.99, 199.00,
  '["10 video generations per month", "50 image generations per month", "All video styles", "Priority support", "HD quality exports"]'::jsonb),

('Pro', 'PRO', 50, 250, 49.99, 499.00,
  '["50 video generations per month", "250 image generations per month", "All video styles", "Priority support", "4K quality exports", "Custom branding", "API access"]'::jsonb),

('Enterprise', 'ENTERPRISE', 200, 1000, 199.99, 1999.00,
  '["200 video generations per month", "1000 image generations per month", "All video styles", "Dedicated support", "4K quality exports", "Custom branding", "API access", "Team collaboration", "Advanced analytics"]'::jsonb),

('Admin', 'ADMIN', -1, -1, 0.00, 0.00,
  '["Unlimited video generations", "Unlimited image generations", "All features", "Full platform access", "Administrative privileges"]'::jsonb);

-- Step 7: Create function to get user tier limits
CREATE OR REPLACE FUNCTION get_user_token_limits(user_uuid uuid)
RETURNS TABLE (
  user_role user_role,
  video_limit integer,
  image_limit integer,
  is_unlimited boolean
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.user_role,
    CASE WHEN sp.monthly_video_tokens = -1 THEN 999999 ELSE sp.monthly_video_tokens END,
    CASE WHEN sp.monthly_image_tokens = -1 THEN 999999 ELSE sp.monthly_image_tokens END,
    (sp.monthly_video_tokens = -1) AS is_unlimited
  FROM profiles p
  LEFT JOIN subscription_plans sp ON p.user_role = sp.user_role
  WHERE p.id = user_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 8: Create function to check if user is admin
CREATE OR REPLACE FUNCTION is_user_admin(user_uuid uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = user_uuid AND user_role = 'ADMIN'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 9: Add index on user_role for faster queries
CREATE INDEX idx_profiles_user_role ON profiles(user_role);

-- Step 10: Add comment to document the schema
COMMENT ON COLUMN profiles.user_role IS 'User subscription tier: FREE, STARTER, PRO, ENTERPRISE, or ADMIN (unlimited access)';
COMMENT ON TABLE subscription_plans IS 'Defines token limits and features for each subscription tier. ADMIN role has -1 tokens (unlimited).';