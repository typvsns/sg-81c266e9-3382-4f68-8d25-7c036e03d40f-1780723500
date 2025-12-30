-- Add stripe_customer_id to profiles if it doesn't exist
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'stripe_customer_id') THEN 
        ALTER TABLE profiles ADD COLUMN stripe_customer_id text; 
    END IF; 
END $$;

-- Update the user_role type to include new roles
-- Postgres enums are hard to update directly in a transaction block with other things sometimes, but let's try adding values
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'CREATOR';
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'AGENCY';