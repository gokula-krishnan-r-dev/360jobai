
-- Replace Stripe columns with Razorpay columns on rms_orders
alter table public.rms_orders
  drop column if exists stripe_session_id,
  drop column if exists stripe_payment_intent_id,
  drop column if exists customer_email,
  drop column if exists customer_name;

alter table public.rms_orders
  add column if not exists razorpay_order_id   text unique,
  add column if not exists razorpay_payment_id text,
  add column if not exists razorpay_signature  text;

drop index if exists idx_rms_orders_stripe_session;
create index if not exists idx_rms_orders_razorpay on public.rms_orders(razorpay_order_id);
