
-- Subscription plans enum
CREATE TYPE subscription_plan AS ENUM ('basic', 'gold', 'premium');
CREATE TYPE subscription_status AS ENUM ('active', 'cancelled', 'expired');
CREATE TYPE order_status AS ENUM ('pending', 'completed', 'cancelled', 'refunded');

-- Subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan              subscription_plan NOT NULL,
  status            subscription_status NOT NULL DEFAULT 'active',
  stripe_session_id text,
  applications_used int NOT NULL DEFAULT 0,
  bids_used         int NOT NULL DEFAULT 0,
  current_period_start timestamptz NOT NULL DEFAULT now(),
  current_period_end   timestamptz NOT NULL DEFAULT (now() + interval '30 days'),
  cancelled_at      timestamptz,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS subscriptions_user_id_idx ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS subscriptions_status_idx  ON subscriptions(status);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sub_owner_select" ON subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "sub_service_all"  ON subscriptions FOR ALL  USING (auth.jwt()->>'role' = 'service_role');

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id                        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                   uuid REFERENCES auth.users(id),
  items                     jsonb NOT NULL,
  total_amount              numeric(12,2) NOT NULL,
  currency                  text NOT NULL DEFAULT 'inr',
  status                    order_status NOT NULL DEFAULT 'pending',
  stripe_session_id         text UNIQUE,
  stripe_payment_intent_id  text,
  customer_email            text,
  customer_name             text,
  plan                      subscription_plan,
  completed_at              timestamptz,
  created_at                timestamptz NOT NULL DEFAULT now(),
  updated_at                timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS orders_user_id_idx            ON orders(user_id);
CREATE INDEX IF NOT EXISTS orders_stripe_session_id_idx  ON orders(stripe_session_id);
CREATE INDEX IF NOT EXISTS orders_status_idx             ON orders(status);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "orders_owner_select"  ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "orders_service_all"   ON orders FOR ALL    USING (auth.jwt()->>'role' = 'service_role');
