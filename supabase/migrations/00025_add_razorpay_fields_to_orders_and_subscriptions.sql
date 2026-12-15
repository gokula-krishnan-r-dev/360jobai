
-- Add Razorpay fields to orders
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS razorpay_order_id   text UNIQUE,
  ADD COLUMN IF NOT EXISTS razorpay_payment_id text;

-- Add Razorpay field to subscriptions (so we can trace which payment provisioned it)
ALTER TABLE subscriptions
  ADD COLUMN IF NOT EXISTS razorpay_payment_id text;

CREATE INDEX IF NOT EXISTS orders_razorpay_order_id_idx ON orders(razorpay_order_id);
