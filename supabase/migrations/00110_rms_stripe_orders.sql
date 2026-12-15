
do $$ begin
  if not exists (select 1 from pg_type where typname = 'rms_order_status') then
    create type rms_order_status as enum ('pending','completed','cancelled','refunded');
  end if;
end $$;

create table if not exists public.rms_orders (
  id                       uuid primary key default gen_random_uuid(),
  user_id                  uuid references auth.users(id),
  skill_id                 uuid references public.rms_skills(id),
  booking_id               uuid references public.rms_bookings(id),
  items                    jsonb not null,
  total_amount             numeric(12,2) not null,
  currency                 text not null default 'inr',
  status                   rms_order_status not null default 'pending',
  stripe_session_id        text unique,
  stripe_payment_intent_id text,
  customer_email           text,
  customer_name            text,
  completed_at             timestamptz,
  created_at               timestamptz default now(),
  updated_at               timestamptz default now()
);

create index if not exists idx_rms_orders_user_id        on public.rms_orders(user_id);
create index if not exists idx_rms_orders_booking_id     on public.rms_orders(booking_id);
create index if not exists idx_rms_orders_stripe_session on public.rms_orders(stripe_session_id);
create index if not exists idx_rms_orders_status         on public.rms_orders(status);

alter table public.rms_orders enable row level security;

do $$ begin
  if not exists (select 1 from pg_policies where tablename='rms_orders' and policyname='rms_orders_select_own') then
    execute 'create policy "rms_orders_select_own" on public.rms_orders for select using (auth.uid() = user_id)';
  end if;
  if not exists (select 1 from pg_policies where tablename='rms_orders' and policyname='rms_orders_service_role_all') then
    execute 'create policy "rms_orders_service_role_all" on public.rms_orders for all using (auth.jwt()->>''role'' = ''service_role'')';
  end if;
end $$;
