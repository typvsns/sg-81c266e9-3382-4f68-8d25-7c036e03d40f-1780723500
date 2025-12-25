ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS subscription_status text CHECK (subscription_status IN ('active', 'inactive', 'cancelled', 'past_due')),
ADD COLUMN IF NOT EXISTS subscription_plan text;