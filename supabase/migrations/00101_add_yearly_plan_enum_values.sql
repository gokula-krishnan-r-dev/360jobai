
-- Add _yearly variants to subscription_plan enum
ALTER TYPE subscription_plan ADD VALUE IF NOT EXISTS 'basic_yearly';
ALTER TYPE subscription_plan ADD VALUE IF NOT EXISTS 'gold_yearly';
ALTER TYPE subscription_plan ADD VALUE IF NOT EXISTS 'premium_yearly';
