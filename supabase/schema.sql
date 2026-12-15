-- ============================================================
-- SECTION: SCHEMA
-- ============================================================

--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: pg_cron; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "pg_cron" WITH SCHEMA "pg_catalog";


--
-- Name: EXTENSION "pg_cron"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION "pg_cron" IS 'Job scheduler for PostgreSQL';


--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA IF NOT EXISTS "public";


--
-- Name: SCHEMA "public"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA "public" IS 'standard public schema';


--
-- Name: pg_net; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "pg_net" WITH SCHEMA "public";


--
-- Name: EXTENSION "pg_net"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION "pg_net" IS 'Async HTTP';


--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";


--
-- Name: EXTENSION "pgcrypto"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION "pgcrypto" IS 'cryptographic functions';


--
-- Name: supabase_vault; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";


--
-- Name: EXTENSION "supabase_vault"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION "supabase_vault" IS 'Supabase Vault Extension';


--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- Name: application_status; Type: TYPE; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
      AND t.typname = 'application_status'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE TYPE "public"."application_status" AS ENUM (
    'pending',
    'reviewed',
    'shortlisted',
    'rejected',
    'withdrawn'
);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: experience_level; Type: TYPE; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
      AND t.typname = 'experience_level'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE TYPE "public"."experience_level" AS ENUM (
    'entry',
    'mid',
    'senior',
    'executive'
);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: job_status; Type: TYPE; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
      AND t.typname = 'job_status'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE TYPE "public"."job_status" AS ENUM (
    'active',
    'closed',
    'draft'
);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: order_status; Type: TYPE; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
      AND t.typname = 'order_status'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE TYPE "public"."order_status" AS ENUM (
    'pending',
    'completed',
    'cancelled',
    'refunded'
);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_order_status; Type: TYPE; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
      AND t.typname = 'rms_order_status'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE TYPE "public"."rms_order_status" AS ENUM (
    'pending',
    'completed',
    'cancelled',
    'refunded'
);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: subscription_plan; Type: TYPE; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
      AND t.typname = 'subscription_plan'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE TYPE "public"."subscription_plan" AS ENUM (
    'basic',
    'gold',
    'premium',
    'basic_yearly',
    'gold_yearly',
    'premium_yearly'
);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: subscription_status; Type: TYPE; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
      AND t.typname = 'subscription_status'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE TYPE "public"."subscription_status" AS ENUM (
    'active',
    'cancelled',
    'expired'
);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: transaction_source_type; Type: TYPE; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
      AND t.typname = 'transaction_source_type'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE TYPE "public"."transaction_source_type" AS ENUM (
    'bid_payment',
    'project_milestone',
    'refund',
    'admin_adjustment',
    'withdrawal',
    'deposit',
    'referral',
    'micro_task'
);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: transaction_type; Type: TYPE; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
      AND t.typname = 'transaction_type'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE TYPE "public"."transaction_type" AS ENUM (
    'credit',
    'debit',
    'hold',
    'release'
);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: user_role; Type: TYPE; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
      AND t.typname = 'user_role'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE TYPE "public"."user_role" AS ENUM (
    'job_seeker',
    'employer',
    'admin'
);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: withdrawal_method; Type: TYPE; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
      AND t.typname = 'withdrawal_method'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE TYPE "public"."withdrawal_method" AS ENUM (
    'upi',
    'bank_transfer'
);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: withdrawal_status; Type: TYPE; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
      AND t.typname = 'withdrawal_status'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE TYPE "public"."withdrawal_status" AS ENUM (
    'pending',
    'processing',
    'approved',
    'rejected'
);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: admin_send_system_message("uuid", "text"); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."admin_send_system_message"("p_user_id" "uuid", "p_content" "text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_system_id uuid := 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
  v_conv_id   uuid;
BEGIN
  -- Only admins may call this
  IF NOT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Forbidden: admin only';
  END IF;

  -- Find or create a conversation between system employer and target user
  SELECT id INTO v_conv_id
  FROM conversations
  WHERE (participant_a = v_system_id AND participant_b = p_user_id)
     OR (participant_a = p_user_id   AND participant_b = v_system_id)
  LIMIT 1;

  IF v_conv_id IS NULL THEN
    INSERT INTO conversations (participant_a, participant_b, last_message_at)
    VALUES (v_system_id, p_user_id, now())
    RETURNING id INTO v_conv_id;
  END IF;

  -- Insert system message
  INSERT INTO messages (conversation_id, sender_id, content)
  VALUES (v_conv_id, v_system_id, p_content);

  -- Bump last_message_at
  UPDATE conversations SET last_message_at = now() WHERE id = v_conv_id;
END;
$$;


--
-- Name: approve_withdrawal("uuid", "text"); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."approve_withdrawal"("p_withdrawal_id" "uuid", "p_admin_notes" "text" DEFAULT NULL::"text") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
  v_withdrawal RECORD;
  v_admin_id uuid;
BEGIN
  v_admin_id := auth.uid();

  IF NOT is_admin(v_admin_id) THEN
    RAISE EXCEPTION 'Not authorized. Admin access required.';
  END IF;

  SELECT * INTO v_withdrawal FROM withdrawal_requests WHERE id = p_withdrawal_id AND status = 'pending' FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Withdrawal request not found or not in pending status.';
  END IF;

  -- Attempt to deduct balance; will throw if insufficient funds
  PERFORM deduct_wallet_balance(
    v_withdrawal.user_id,
    v_withdrawal.amount,
    'Withdrawal Approved',
    'withdrawal',
    p_withdrawal_id
  );

  UPDATE withdrawal_requests
  SET status = 'approved',
      admin_notes = p_admin_notes,
      processed_at = now(),
      processed_by = v_admin_id,
      updated_at = now()
  WHERE id = p_withdrawal_id;

  RETURN true;
END;
$$;


--
-- Name: auto_approve_stale_micro_tasks(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."auto_approve_stale_micro_tasks"() RETURNS integer
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_updated_count integer := 0;
  v_rec record;
BEGIN
  -- We need to approve submissions that have been 'pending' for > 48 hours
  -- and we should probably also credit the worker's wallet/earnings if applicable.
  -- For now, we'll just update the status to 'approved' and set the feedback.
  
  FOR v_rec IN 
    SELECT s.id, s.worker_id, s.task_id, t.reward_amount
    FROM micro_task_submissions s
    JOIN micro_tasks t ON s.task_id = t.id
    WHERE s.status = 'pending' 
      AND s.updated_at < NOW() - INTERVAL '48 hours'
  LOOP
    -- Update submission status
    UPDATE micro_task_submissions 
    SET status = 'approved',
        feedback = 'Auto-approved by system (48h timeout without employer review)',
        updated_at = NOW()
    WHERE id = v_rec.id;
    
    -- Increment the completed count on the task if it hasn't reached max
    UPDATE micro_tasks
    SET participants_completed = LEAST(participants_completed + 1, participants_needed)
    WHERE id = v_rec.task_id;
    
    -- In a full implementation, we'd also trigger the wallet credit here via an RPC or trigger.
    -- (There is likely an existing trigger that handles wallet credits when status changes to 'approved')
    
    v_updated_count := v_updated_count + 1;
  END LOOP;
  
  RETURN v_updated_count;
END;
$$;


--
-- Name: auto_refresh_bid_windows(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."auto_refresh_bid_windows"() RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  UPDATE freelance_projects
  SET
    expires_at = now() + (floor(random() * 2) + 4) * interval '1 minute',
    seed_bid_count = floor(random() * 35) + 15, -- 15 to 49 simulated joined users
    updated_at = now()
  WHERE status = 'open'
    AND expires_at IS NOT NULL
    AND expires_at < now();
END;
$$;


--
-- Name: can_review_skill("uuid", "uuid"); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."can_review_skill"("p_skill_id" "uuid", "p_booking_id" "uuid") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_count integer;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM rms_bookings b
  WHERE b.id          = p_booking_id
    AND b.skill_id    = p_skill_id
    AND b.customer_id = auth.uid()
    AND b.status      = 'completed'
    AND b.review_id   IS NULL;
  RETURN v_count > 0;
END;
$$;


--
-- Name: check_rate_limit("text", integer, integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."check_rate_limit"("p_key" "text", "p_max" integer, "p_window_seconds" integer) RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_bucket TIMESTAMPTZ;
  v_count  INT;
BEGIN
  -- Compute current window bucket (floor to window boundary)
  v_bucket := to_timestamp(
    floor(extract(epoch FROM now()) / p_window_seconds) * p_window_seconds
  );

  -- Upsert: insert new bucket with count=1, or increment existing
  INSERT INTO rate_limit_buckets (key, bucket, count, updated_at)
  VALUES (p_key, v_bucket, 1, now())
  ON CONFLICT (key, bucket)
  DO UPDATE SET
    count      = rate_limit_buckets.count + 1,
    updated_at = now()
  RETURNING count INTO v_count;

  -- Opportunistic cleanup (1-in-100 calls) to avoid table bloat
  IF random() < 0.01 THEN
    PERFORM prune_rate_limit_buckets();
  END IF;

  RETURN v_count <= p_max;
END;
$$;


--
-- Name: credit_wallet("uuid", numeric, "text", "public"."transaction_source_type", "uuid"); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."credit_wallet"("p_user_id" "uuid", "p_amount" numeric, "p_note" "text" DEFAULT NULL::"text", "p_source_type" "public"."transaction_source_type" DEFAULT 'admin_adjustment'::"public"."transaction_source_type", "p_source_id" "uuid" DEFAULT NULL::"uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
  v_balance numeric;
BEGIN
  INSERT INTO wallets (user_id, balance, total_earned)
    VALUES (p_user_id, p_amount, p_amount)
  ON CONFLICT (user_id) DO UPDATE
    SET balance      = wallets.balance      + EXCLUDED.balance,
        total_earned = wallets.total_earned + EXCLUDED.total_earned,
        updated_at   = now()
  RETURNING balance INTO v_balance;

  INSERT INTO wallet_transactions (user_id, type, amount, balance_after, source_type, source_id, description)
  VALUES (p_user_id, 'credit', p_amount, v_balance, p_source_type, p_source_id, p_note);
END;
$$;


--
-- Name: deduct_wallet_balance("uuid", numeric, "text", "public"."transaction_source_type", "uuid"); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."deduct_wallet_balance"("p_user_id" "uuid", "p_amount" numeric, "p_note" "text" DEFAULT NULL::"text", "p_source_type" "public"."transaction_source_type" DEFAULT 'withdrawal'::"public"."transaction_source_type", "p_source_id" "uuid" DEFAULT NULL::"uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
  v_balance numeric;
BEGIN
  UPDATE wallets
  SET balance         = balance - p_amount,
      total_withdrawn = total_withdrawn + p_amount,
      updated_at      = now()
  WHERE user_id = p_user_id
  RETURNING balance INTO v_balance;

  IF v_balance < 0 OR v_balance IS NULL THEN
     RAISE EXCEPTION 'Insufficient funds.';
  END IF;

  INSERT INTO wallet_transactions (user_id, type, amount, balance_after, source_type, source_id, description)
  VALUES (p_user_id, 'debit', p_amount, v_balance, p_source_type, p_source_id, p_note);
END;
$$;


--
-- Name: enforce_bid_rate_limit(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."enforce_bid_rate_limit"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
  v_count      int;
  v_has_sub    boolean;
  v_limit      int := 5;
BEGIN
  -- Check if user has an active paid subscription
  SELECT EXISTS (
    SELECT 1 FROM subscriptions
    WHERE user_id = auth.uid()
      AND status = 'active'
      AND current_period_end > now()
  ) INTO v_has_sub;

  IF v_has_sub THEN
    RETURN NEW; -- Subscribers bypass rate limit
  END IF;

  -- Count bids placed today
  SELECT COUNT(*) INTO v_count
  FROM freelance_bids
  WHERE freelancer_id = auth.uid()
    AND created_at >= date_trunc('day', now());

  IF v_count >= v_limit THEN
    RAISE EXCEPTION 'RATE_LIMIT: Daily bid limit reached (% bids). Upgrade to Pro for unlimited bids.', v_limit;
  END IF;

  RETURN NEW;
END;
$$;


--
-- Name: expire_past_subscriptions(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."expire_past_subscriptions"() RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  UPDATE subscriptions
  SET status = 'expired', expired_at = now()
  WHERE status = 'active'
    AND current_period_end < now();
END;
$$;


--
-- Name: expire_rms_boosts(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."expire_rms_boosts"() RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  -- Mark expired boost records inactive
  UPDATE rms_boosts
  SET    is_active = FALSE
  WHERE  is_active = TRUE AND expires_at < NOW();

  -- Clear boost flags on skills whose active boost has expired
  UPDATE rms_skills s
  SET    is_boosted = FALSE,
         boost_expires_at = NULL,
         boost_plan = NULL
  WHERE  s.is_boosted = TRUE
    AND  s.boost_expires_at < NOW();
END;
$$;


--
-- Name: get_completed_booking_for_review("uuid"); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."get_completed_booking_for_review"("p_skill_id" "uuid") RETURNS TABLE("booking_id" "uuid", "already_reviewed" boolean)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
BEGIN
  RETURN QUERY
  SELECT
    b.id AS booking_id,
    (b.review_id IS NOT NULL) AS already_reviewed
  FROM rms_bookings b
  WHERE b.skill_id     = p_skill_id
    AND b.customer_id  = auth.uid()
    AND b.status       = 'completed'
  ORDER BY b.completed_at DESC NULLS LAST
  LIMIT 1;
END;
$$;


--
-- Name: get_monthly_referral_leaderboard(integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."get_monthly_referral_leaderboard"("limit_rows" integer DEFAULT 20) RETURNS TABLE("rank" bigint, "user_id" "uuid", "display_name" "text", "avatar_url" "text", "total_clicks" bigint, "total_apps" bigint)
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
  SELECT
    ROW_NUMBER() OVER (ORDER BY COUNT(rc.id) DESC, MIN(rc.created_at)) AS rank,
    p.id                                          AS user_id,
    -- First name + last initial for privacy
    CASE
      WHEN p.full_name IS NOT NULL AND p.full_name <> ''
        THEN SPLIT_PART(p.full_name, ' ', 1) ||
             CASE WHEN SPLIT_PART(p.full_name, ' ', 2) <> ''
               THEN ' ' || LEFT(SPLIT_PART(p.full_name, ' ', 2), 1) || '.'
               ELSE '' END
      ELSE 'Anonymous'
    END                                           AS display_name,
    p.avatar_url                                  AS avatar_url,
    COALESCE(clicks.cnt, 0)                       AS total_clicks,
    COUNT(rc.id)                                  AS total_apps
  FROM referral_codes rcode
  JOIN profiles p ON p.id = rcode.user_id
  -- Only conversions this calendar month
  LEFT JOIN referral_conversions rc
    ON rc.referral_code = rcode.code
    AND DATE_TRUNC('month', rc.created_at) = DATE_TRUNC('month', NOW())
  -- Click counts this month
  LEFT JOIN (
    SELECT referral_code, COUNT(*) AS cnt
    FROM referral_clicks
    WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', NOW())
    GROUP BY referral_code
  ) clicks ON clicks.referral_code = rcode.code
  GROUP BY p.id, p.full_name, p.avatar_url, clicks.cnt
  HAVING COUNT(rc.id) > 0
  ORDER BY COUNT(rc.id) DESC, MIN(rc.created_at)
  LIMIT limit_rows;
$$;


--
-- Name: get_my_verified_jobs_count(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."get_my_verified_jobs_count"() RETURNS integer
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
  SELECT verified_jobs_count
  FROM profiles
  WHERE id = auth.uid();
$$;


--
-- Name: get_or_create_conversation("uuid"); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."get_or_create_conversation"("other_user_id" "uuid") RETURNS "uuid"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_conv_id UUID;
  v_user_id UUID := auth.uid();
BEGIN
  -- First try to find an existing conversation
  SELECT id INTO v_conv_id
  FROM conversations
  WHERE (participant_a = v_user_id AND participant_b = other_user_id)
     OR (participant_a = other_user_id AND participant_b = v_user_id)
  LIMIT 1;

  -- If not found, create a new one
  IF v_conv_id IS NULL THEN
    INSERT INTO conversations (participant_a, participant_b, last_message_at)
    VALUES (v_user_id, other_user_id, now())
    RETURNING id INTO v_conv_id;
  END IF;

  RETURN v_conv_id;
END;
$$;


--
-- Name: get_user_push_status("text"); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."get_user_push_status"("lookup_email" "text") RETURNS TABLE("user_id" "uuid", "email" "text", "full_name" "text", "has_sub" boolean, "sub_count" bigint, "sub_created" timestamp with time zone)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
BEGIN
  RETURN QUERY
  SELECT
    u.id                      AS user_id,
    u.email                   AS email,
    p.full_name               AS full_name,
    COUNT(ps.id) > 0          AS has_sub,
    COUNT(ps.id)              AS sub_count,
    MAX(ps.created_at)        AS sub_created
  FROM auth.users u
  LEFT JOIN public.profiles p ON p.id = u.id
  LEFT JOIN public.push_subscriptions ps ON ps.user_id = u.id
  WHERE LOWER(u.email) = LOWER(lookup_email)
  GROUP BY u.id, u.email, p.full_name;
END;
$$;


--
-- Name: get_user_role("uuid"); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."get_user_role"("uid" "uuid") RETURNS "public"."user_role"
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
  SELECT role FROM profiles WHERE id = uid;
$$;


--
-- Name: handle_new_user(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."handle_new_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
BEGIN
  INSERT INTO public.profiles (id, email, phone, role)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.phone,
    'job_seeker'::public.user_role
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;


--
-- Name: handle_withdrawal_request(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."handle_withdrawal_request"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
  v_balance NUMERIC(10,2);
BEGIN
  -- Handle INSERT: Deduct balance
  IF TG_OP = 'INSERT' THEN
    -- Ensure wallet exists and has enough balance
    SELECT balance INTO v_balance FROM public.wallets WHERE user_id = NEW.user_id FOR UPDATE;
    
    IF v_balance IS NULL THEN
      RAISE EXCEPTION 'Wallet not found for user';
    END IF;

    IF v_balance < NEW.amount THEN
      RAISE EXCEPTION 'Insufficient wallet balance for withdrawal';
    END IF;

    -- Deduct balance
    UPDATE public.wallets 
    SET balance = balance - NEW.amount,
        updated_at = NOW()
    WHERE user_id = NEW.user_id
    RETURNING balance INTO v_balance;

    -- Record transaction
    INSERT INTO public.wallet_transactions (
      user_id, 
      type, 
      amount, 
      balance_after, 
      source_type, 
      source_id, 
      description
    ) VALUES (
      NEW.user_id,
      'debit',
      NEW.amount,
      v_balance,
      'withdrawal',
      NEW.id,
      'Withdrawal request initiated'
    );
  END IF;

  -- Handle UPDATE (Approval / Rejection)
  IF TG_OP = 'UPDATE' AND OLD.status != NEW.status THEN
    -- If approved, update total_withdrawn
    IF NEW.status = 'approved' THEN
      UPDATE public.wallets 
      SET total_withdrawn = total_withdrawn + NEW.amount,
          updated_at = NOW()
      WHERE user_id = NEW.user_id;
      
      NEW.processed_at := NOW();
      -- transaction history remains the same, money is already deducted
    END IF;

    -- If rejected, refund the balance
    IF NEW.status = 'rejected' THEN
      UPDATE public.wallets 
      SET balance = balance + NEW.amount,
          updated_at = NOW()
      WHERE user_id = NEW.user_id
      RETURNING balance INTO v_balance;

      -- Record refund transaction
      INSERT INTO public.wallet_transactions (
        user_id, 
        type, 
        amount, 
        balance_after, 
        source_type, 
        source_id, 
        description
      ) VALUES (
        NEW.user_id,
        'credit',
        NEW.amount,
        v_balance,
        'refund',
        NEW.id,
        'Withdrawal request rejected - Refund: ' || COALESCE(NEW.rejection_reason, '')
      );
      
      NEW.processed_at := NOW();
    END IF;
  END IF;

  RETURN NEW;
END;
$$;


--
-- Name: is_admin(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."is_admin"() RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    AS $$
  SELECT EXISTS(SELECT 1 FROM profiles WHERE id=auth.uid() AND role='admin');
$$;


--
-- Name: is_admin("uuid"); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."is_admin"("uid" "uuid") RETURNS boolean
    LANGUAGE "sql" SECURITY DEFINER
    AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles WHERE id = uid AND role = 'admin'
  );
$$;


--
-- Name: is_conversation_participant("uuid"); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."is_conversation_participant"("conv_id" "uuid") RETURNS boolean
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
  select exists (
    select 1 from conversations
    where id = conv_id
      and (participant_a = auth.uid() or participant_b = auth.uid())
  );
$$;


--
-- Name: link_review_to_booking(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."link_review_to_booking"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  UPDATE rms_bookings SET review_id = NEW.id WHERE id = NEW.booking_id;
  RETURN NEW;
END;
$$;


--
-- Name: notify_bid_status_change(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."notify_bid_status_change"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_project_title TEXT;
  v_link          TEXT;
BEGIN
  -- Only fire when status changes to 'awarded' or 'rejected'
  IF NEW.status NOT IN ('awarded', 'rejected') THEN
    RETURN NEW;
  END IF;
  IF OLD.status = NEW.status THEN
    RETURN NEW;   -- no actual change
  END IF;

  -- Fetch project title for the notification message
  SELECT title INTO v_project_title
  FROM   freelance_projects
  WHERE  id = NEW.project_id;

  v_link := '/bidding/' || NEW.project_id::text;

  IF NEW.status = 'awarded' THEN
    INSERT INTO notifications (user_id, type, title, message, link)
    VALUES (
      NEW.freelancer_id,
      'bid_status',
      '🎉 Your bid was awarded!',
      'Congratulations! You won the project: ' || COALESCE(v_project_title, 'a freelance project') || '. Check it out now.',
      v_link
    );
  ELSIF NEW.status = 'rejected' THEN
    INSERT INTO notifications (user_id, type, title, message, link)
    VALUES (
      NEW.freelancer_id,
      'bid_status',
      'Bid update',
      'Your bid on "' || COALESCE(v_project_title, 'a freelance project') || '" was not selected this time. Keep bidding!',
      v_link
    );
  END IF;

  RETURN NEW;
END;
$$;


--
-- Name: notify_employer_bid_milestone(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."notify_employer_bid_milestone"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_bid_count      integer;
  v_project_title  text;
  v_employer_id    uuid;
  v_link           text;
  v_title          text;
  v_message        text;
  v_already_sent   boolean;
BEGIN
  -- Count bids for this project (including the new one)
  SELECT COUNT(*) INTO v_bid_count
  FROM   freelance_bids
  WHERE  project_id = NEW.project_id;

  -- Only act at milestone thresholds
  IF v_bid_count NOT IN (10, 15, 20) THEN
    RETURN NEW;
  END IF;

  -- Fetch project info
  SELECT title, client_id
  INTO   v_project_title, v_employer_id
  FROM   freelance_projects
  WHERE  id = NEW.project_id;

  IF v_employer_id IS NULL THEN
    RETURN NEW;
  END IF;

  v_link := '/bidding/' || NEW.project_id::text;

  -- De-duplicate: skip if we already sent this exact milestone notification
  SELECT EXISTS (
    SELECT 1 FROM notifications
    WHERE  user_id = v_employer_id
      AND  type    = 'bid_status'
      AND  link    = v_link
      AND  message LIKE '%' || v_bid_count::text || ' bid%'
  ) INTO v_already_sent;

  IF v_already_sent THEN
    RETURN NEW;
  END IF;

  -- Build message per milestone
  IF v_bid_count = 20 THEN
    v_title   := '🚀 Bid limit reached!';
    v_message := 'Your project "' || COALESCE(v_project_title, 'Untitled') || '" has received all ' || v_bid_count || ' bids. Review proposals and award a winner now.';
  ELSIF v_bid_count = 15 THEN
    v_title   := '⚡ 15 bids and counting!';
    v_message := '"' || COALESCE(v_project_title, 'Your project') || '" has 15 bids — only 5 slots remaining. Start shortlisting before it fills up.';
  ELSE
    v_title   := '🎯 10 bids received!';
    v_message := '"' || COALESCE(v_project_title, 'Your project') || '" has 10 bids. Good momentum — review proposals anytime.';
  END IF;

  INSERT INTO notifications (user_id, type, title, message, link)
  VALUES (v_employer_id, 'bid_status', v_title, v_message, v_link);

  RETURN NEW;
END;
$$;


--
-- Name: notify_job_match(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."notify_job_match"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_rec     RECORD;
  v_link    TEXT;
  v_count   INT := 0;
BEGIN
  -- Only fire for active jobs
  IF NEW.status IS DISTINCT FROM 'active' THEN
    RETURN NEW;
  END IF;

  v_link := '/jobs/' || NEW.id::text;

  FOR v_rec IN
    SELECT DISTINCT ja.user_id
    FROM   job_alerts ja
    WHERE  ja.active = TRUE
      AND  ja.user_id <> NEW.employer_id   -- don't notify the poster
      AND  (
             -- category match
             (ja.category IS NOT NULL AND ja.category = NEW.category)
             OR
             -- any keyword matches job title or description (case-insensitive)
             EXISTS (
               SELECT 1
               FROM   unnest(ja.keywords) AS kw
               WHERE  NEW.title       ILIKE '%' || kw || '%'
                  OR  NEW.description ILIKE '%' || kw || '%'
             )
           )
    LIMIT 200
  LOOP
    INSERT INTO notifications (user_id, type, title, message, link)
    VALUES (
      v_rec.user_id,
      'job_match',
      '🔔 New job match: ' || NEW.title,
      'A new ' || COALESCE(NEW.category, 'job') || ' role in ' ||
        COALESCE(NEW.location, 'India') || ' matches your job alert. Apply now!',
      v_link
    )
    ON CONFLICT DO NOTHING;

    v_count := v_count + 1;
  END LOOP;

  RETURN NEW;
END;
$$;


--
-- Name: notify_on_application_status_change(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."notify_on_application_status_change"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
  v_title   text;
  v_message text;
  v_type    text := 'application_status';
  v_job_title text;
BEGIN
  -- Only fire when status actually changes
  IF OLD.status = NEW.status THEN RETURN NEW; END IF;

  -- Fetch job title for a richer message
  SELECT title INTO v_job_title FROM public.jobs WHERE id = NEW.job_id;
  v_job_title := COALESCE(v_job_title, 'a job');

  CASE NEW.status
    WHEN 'reviewed' THEN
      v_title   := 'Application Under Review';
      v_message := 'Your application for "' || v_job_title || '" is being reviewed by the employer.';
    WHEN 'shortlisted' THEN
      v_title   := 'You''ve Been Shortlisted! 🎉';
      v_message := 'Great news — you''ve been shortlisted for "' || v_job_title || '". Expect to hear from the employer soon.';
    WHEN 'rejected' THEN
      v_title   := 'Application Update';
      v_message := 'Thank you for applying to "' || v_job_title || '". Unfortunately you were not selected this time. Keep going!';
    WHEN 'withdrawn' THEN
      RETURN NEW; -- no notification for self-withdrawal
    ELSE
      v_title   := 'Application Status Updated';
      v_message := 'Your application for "' || v_job_title || '" status changed to: ' || NEW.status || '.';
  END CASE;

  INSERT INTO public.notifications(user_id, type, title, message, link)
  VALUES (NEW.applicant_id, v_type, v_title, v_message, '/applications');

  RETURN NEW;
END;
$$;


--
-- Name: notify_on_bid_status_change(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."notify_on_bid_status_change"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
  v_title   text;
  v_message text;
  v_project_title text;
BEGIN
  IF OLD.status = NEW.status THEN RETURN NEW; END IF;

  SELECT title INTO v_project_title FROM public.freelance_projects WHERE id = NEW.project_id;
  v_project_title := COALESCE(v_project_title, 'a project');

  CASE NEW.status
    WHEN 'awarded' THEN
      v_title   := 'Bid Awarded! 🏆';
      v_message := 'Congratulations! Your bid on "' || v_project_title || '" has been awarded. Check the project for next steps.';
    WHEN 'rejected' THEN
      v_title   := 'Bid Not Selected';
      v_message := 'Your bid on "' || v_project_title || '" was not selected this time. Keep bidding!';
    ELSE
      RETURN NEW;
  END CASE;

  INSERT INTO public.notifications(user_id, type, title, message, link)
  VALUES (NEW.freelancer_id, 'bid_status', v_title, v_message, '/my-bids');

  RETURN NEW;
END;
$$;


--
-- Name: prevent_self_bid(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."prevent_self_bid"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
    v_client_id UUID;
BEGIN
    SELECT client_id INTO v_client_id
    FROM freelance_projects
    WHERE id = NEW.project_id;
    
    IF NEW.freelancer_id = v_client_id THEN
        RAISE EXCEPTION 'You cannot bid on your own project';
    END IF;
    
    RETURN NEW;
END;
$$;


--
-- Name: process_micro_task_submission(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."process_micro_task_submission"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
  v_task public.micro_tasks%ROWTYPE;
  v_reward NUMERIC(10,2);
  v_employer_id UUID;
  v_seeker_id UUID;
  v_seeker_balance NUMERIC(10,2);
BEGIN
  -- Get task details
  SELECT * INTO v_task FROM public.micro_tasks WHERE id = NEW.task_id;
  v_reward := v_task.reward_amount;
  v_employer_id := v_task.employer_id;
  v_seeker_id := NEW.seeker_id;

  -- 1. AI Auto-Approval Logic (only if pending)
  IF (TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND OLD.status = 'pending_review')) 
     AND NEW.status = 'pending_review' 
     AND NEW.ai_score >= 90 THEN
    NEW.status := 'approved';
  END IF;

  -- 2. Payout Logic (only triggers when status transitions to 'approved')
  IF TG_OP = 'UPDATE' AND OLD.status != 'approved' AND NEW.status = 'approved' THEN
    -- In a real app we'd deduct from employer, but for now we just add to seeker
    
    -- Ensure seeker has a wallet
    INSERT INTO public.wallets (user_id, balance, total_earned) 
    VALUES (v_seeker_id, 0, 0)
    ON CONFLICT (user_id) DO NOTHING;

    -- Update seeker wallet
    UPDATE public.wallets 
    SET balance = balance + v_reward,
        total_earned = total_earned + v_reward,
        updated_at = NOW()
    WHERE user_id = v_seeker_id
    RETURNING balance INTO v_seeker_balance;

    -- Record transaction
    INSERT INTO public.wallet_transactions (
      user_id, 
      type, 
      amount, 
      balance_after, 
      source_type, 
      source_id, 
      description
    ) VALUES (
      v_seeker_id,
      'credit',
      v_reward,
      v_seeker_balance,
      'micro_task',
      NEW.id,
      'Payment for completing Micro Task: ' || v_task.title
    );
  END IF;
  
  -- Also handle insertions that are immediately approved (auto-approval on insert)
  IF TG_OP = 'INSERT' AND NEW.status = 'approved' THEN
     -- Ensure seeker has a wallet
    INSERT INTO public.wallets (user_id, balance, total_earned) 
    VALUES (v_seeker_id, 0, 0)
    ON CONFLICT (user_id) DO NOTHING;

    -- Update seeker wallet
    UPDATE public.wallets 
    SET balance = balance + v_reward,
        total_earned = total_earned + v_reward,
        updated_at = NOW()
    WHERE user_id = v_seeker_id
    RETURNING balance INTO v_seeker_balance;

    -- Record transaction
    INSERT INTO public.wallet_transactions (
      user_id, 
      type, 
      amount, 
      balance_after, 
      source_type, 
      source_id, 
      description
    ) VALUES (
      v_seeker_id,
      'credit',
      v_reward,
      v_seeker_balance,
      'micro_task',
      NEW.id,
      'Payment for completing Micro Task: ' || v_task.title
    );
  END IF;

  RETURN NEW;
END;
$$;


--
-- Name: prune_rate_limit_buckets(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."prune_rate_limit_buckets"() RETURNS "void"
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
  DELETE FROM rate_limit_buckets WHERE updated_at < now() - INTERVAL '1 hour';
$$;


--
-- Name: recalculate_trust_score("uuid"); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."recalculate_trust_score"("p_user_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
  v_score smallint := 50;
  v_profile profiles%ROWTYPE;
BEGIN
  SELECT * INTO v_profile FROM profiles WHERE id = p_user_id;
  IF NOT FOUND THEN RETURN; END IF;

  -- Email verification
  IF v_profile.is_email_verified THEN v_score := v_score + 10; ELSE v_score := v_score - 10; END IF;
  -- Phone verification
  IF v_profile.is_phone_verified THEN v_score := v_score + 10; ELSE v_score := v_score - 5; END IF;
  -- Identity verification
  IF v_profile.is_identity_verified THEN v_score := v_score + 20; ELSE v_score := v_score - 10; END IF;
  
  -- Penalize for bad account status
  IF v_profile.account_status = 'suspended' THEN v_score := v_score - 40; END IF;
  IF v_profile.account_status = 'under_review' THEN v_score := v_score - 20; END IF;

  UPDATE profiles SET trust_score = GREATEST(0, LEAST(100, v_score)) WHERE id = p_user_id;
END;
$$;


--
-- Name: recalculate_verified_jobs_count("uuid"); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."recalculate_verified_jobs_count"("p_user_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_count integer;
BEGIN
  SELECT COUNT(*)::integer
  INTO v_count
  FROM freelance_bids fb
  JOIN freelance_projects fp ON fp.id = fb.project_id
  WHERE fb.freelancer_id = p_user_id
    AND fb.status = 'awarded'
    AND fp.status = 'awarded'
    AND fp.escrow_status = 'released';

  UPDATE profiles SET verified_jobs_count = v_count WHERE id = p_user_id;
END;
$$;


--
-- Name: refresh_skill_bookings(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."refresh_skill_bookings"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  UPDATE rms_skills
  SET total_bookings = (SELECT COUNT(*) FROM rms_bookings WHERE skill_id = NEW.skill_id AND status='completed'),
      total_earnings = (SELECT COALESCE(SUM(amount),0) FROM rms_bookings WHERE skill_id = NEW.skill_id AND provider_id = NEW.provider_id AND status='completed')
  WHERE id = NEW.skill_id;
  RETURN NEW;
END;
$$;


--
-- Name: refresh_skill_rating(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."refresh_skill_rating"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  UPDATE rms_skills
  SET avg_rating   = (SELECT COALESCE(AVG(rating),0) FROM rms_reviews WHERE skill_id = NEW.skill_id),
      total_reviews= (SELECT COUNT(*)               FROM rms_reviews WHERE skill_id = NEW.skill_id)
  WHERE id = NEW.skill_id;
  RETURN NEW;
END;
$$;


--
-- Name: reject_withdrawal("uuid", "text", "text"); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."reject_withdrawal"("p_withdrawal_id" "uuid", "p_reason" "text", "p_admin_notes" "text" DEFAULT NULL::"text") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
  v_withdrawal RECORD;
  v_admin_id uuid;
BEGIN
  v_admin_id := auth.uid();

  IF NOT is_admin(v_admin_id) THEN
    RAISE EXCEPTION 'Not authorized. Admin access required.';
  END IF;

  SELECT * INTO v_withdrawal FROM withdrawal_requests WHERE id = p_withdrawal_id AND status = 'pending' FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Withdrawal request not found or not in pending status.';
  END IF;

  UPDATE withdrawal_requests
  SET status = 'rejected',
      rejection_reason = p_reason,
      admin_notes = p_admin_notes,
      processed_at = now(),
      processed_by = v_admin_id,
      updated_at = now()
  WHERE id = p_withdrawal_id;

  RETURN true;
END;
$$;


--
-- Name: send_system_message("uuid", "text"); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."send_system_message"("p_conversation_id" "uuid", "p_content" "text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_system_id uuid := 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
BEGIN
  -- Safety: only allow if the calling user is a participant of the conversation
  IF NOT EXISTS (
    SELECT 1 FROM conversations
    WHERE id = p_conversation_id
      AND (participant_a = auth.uid() OR participant_b = auth.uid())
  ) THEN
    RAISE EXCEPTION 'Not a participant of this conversation';
  END IF;

  -- Insert message as system employer
  INSERT INTO messages (conversation_id, sender_id, content)
  VALUES (p_conversation_id, v_system_id, p_content);

  -- Update conversation last_message_at
  UPDATE conversations
  SET last_message_at = now()
  WHERE id = p_conversation_id;
END;
$$;


--
-- Name: set_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."set_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;


--
-- Name: stamp_booking_review_id(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."stamp_booking_review_id"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
BEGIN
  UPDATE rms_bookings
  SET review_id  = NEW.id,
      updated_at = now()
  WHERE id = NEW.booking_id
    AND review_id IS NULL;
  RETURN NULL;
END;
$$;


--
-- Name: sync_employer_verification_status(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."sync_employer_verification_status"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  IF NEW.status = 'approved' THEN
    UPDATE profiles SET
      verification_status = 'verified',
      is_verified = true
    WHERE id = NEW.employer_id;
  ELSIF NEW.status = 'rejected' THEN
    UPDATE profiles SET
      verification_status = 'rejected',
      is_verified = false
    WHERE id = NEW.employer_id;
  ELSIF NEW.status = 'submitted' THEN
    UPDATE profiles SET
      verification_status = 'pending',
      is_verified = false
    WHERE id = NEW.employer_id;
  END IF;
  RETURN NEW;
END;
$$;


--
-- Name: sync_skill_rating(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."sync_skill_rating"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_skill_id uuid;
  v_avg      numeric;
  v_total    integer;
BEGIN
  -- Determine which skill_id was affected
  v_skill_id := CASE TG_OP WHEN 'DELETE' THEN OLD.skill_id ELSE NEW.skill_id END;

  SELECT
    COALESCE(ROUND(AVG(rating)::numeric, 1), 0),
    COUNT(*)
  INTO v_avg, v_total
  FROM rms_reviews
  WHERE skill_id = v_skill_id;

  UPDATE rms_skills
  SET
    avg_rating    = v_avg,
    total_reviews = v_total,
    updated_at    = now()
  WHERE id = v_skill_id;

  RETURN NULL; -- AFTER trigger, return value ignored
END;
$$;


--
-- Name: touch_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."touch_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;


--
-- Name: unread_message_count(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."unread_message_count"() RETURNS bigint
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
  select count(*) from messages m
  join conversations c on c.id = m.conversation_id
  where (c.participant_a = auth.uid() or c.participant_b = auth.uid())
    and m.sender_id <> auth.uid()
    and m.read_at is null;
$$;


--
-- Name: update_micro_task_submissions_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."update_micro_task_submissions_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$;


--
-- Name: update_micro_tasks_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."update_micro_tasks_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$;


--
-- Name: update_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."update_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE OR REPLACE FUNCTION "public"."update_updated_at_column"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;


SET default_tablespace = '';

SET default_table_access_method = "heap";

--
-- Name: ai_match_cache; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."ai_match_cache" (
    "user_id" "uuid" NOT NULL,
    "results" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "analyzed_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: app_releases; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."app_releases" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "version" "text" NOT NULL,
    "platform" "text" NOT NULL,
    "file_path" "text" NOT NULL,
    "file_size_bytes" bigint,
    "release_notes" "text",
    "is_latest" boolean DEFAULT false NOT NULL,
    "downloads" bigint DEFAULT 0 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "created_by" "uuid",
    CONSTRAINT "app_releases_platform_check" CHECK (("platform" = ANY (ARRAY['android'::"text", 'ios'::"text", 'all'::"text"])))
);


--
-- Name: app_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."app_settings" (
    "key" "text" NOT NULL,
    "value" "jsonb" NOT NULL,
    "label" "text" NOT NULL,
    "description" "text",
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "updated_by" "uuid"
);


--
-- Name: applications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."applications" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "job_id" "uuid" NOT NULL,
    "applicant_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "resume_id" "uuid",
    "status" "public"."application_status" DEFAULT 'pending'::"public"."application_status" NOT NULL,
    "cover_letter" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "pipeline_stage" "text" DEFAULT 'applied'::"text" NOT NULL,
    CONSTRAINT "applications_pipeline_stage_check" CHECK (("pipeline_stage" = ANY (ARRAY['applied'::"text", 'screened'::"text", 'interviewed'::"text", 'offered'::"text", 'hired'::"text", 'rejected'::"text"])))
);


--
-- Name: blog_posts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."blog_posts" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "title" "text" NOT NULL,
    "slug" "text" NOT NULL,
    "excerpt" "text",
    "content" "text" NOT NULL,
    "featured_image" "text",
    "category" "text",
    "author_id" "uuid",
    "status" "text" DEFAULT 'draft'::"text" NOT NULL,
    "publish_date" timestamp with time zone,
    "meta_title" "text",
    "meta_description" "text",
    "keywords" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "blog_posts_status_check" CHECK (("status" = ANY (ARRAY['draft'::"text", 'published'::"text", 'scheduled'::"text"])))
);


--
-- Name: chat_messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."chat_messages" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "role" "text" NOT NULL,
    "content" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "chat_messages_role_check" CHECK (("role" = ANY (ARRAY['user'::"text", 'assistant'::"text"])))
);


--
-- Name: company_follows; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."company_follows" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "follower_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "employer_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: company_profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."company_profiles" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "employer_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "slug" "text" NOT NULL,
    "banner_url" "text",
    "logo_url" "text",
    "tagline" "text",
    "description" "text",
    "culture_highlights" "text",
    "perks" "text"[],
    "gallery_urls" "text"[] DEFAULT '{}'::"text"[],
    "industry" "text",
    "website" "text",
    "location" "text",
    "employee_count" integer,
    "founded_year" integer,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: company_reviews; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."company_reviews" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "company_profile_id" "uuid" NOT NULL,
    "reviewer_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "rating" integer NOT NULL,
    "pros" "text",
    "cons" "text",
    "advice" "text",
    "is_anonymous" boolean DEFAULT true NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "company_reviews_rating_check" CHECK ((("rating" >= 1) AND ("rating" <= 5)))
);


--
-- Name: contact_messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."contact_messages" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "email" "text" NOT NULL,
    "subject" "text" NOT NULL,
    "message" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: conversations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."conversations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "participant_a" "uuid" NOT NULL,
    "participant_b" "uuid" NOT NULL,
    "last_message_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "no_self_conv" CHECK (("participant_a" <> "participant_b")),
    CONSTRAINT "participants_ordered" CHECK (("participant_a" < "participant_b"))
);


--
-- Name: email_job_alerts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."email_job_alerts" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "email" "text" NOT NULL,
    "keywords" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "frequency" "text" DEFAULT 'daily'::"text" NOT NULL,
    "active" boolean DEFAULT true NOT NULL,
    "confirmed" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "email_job_alerts_frequency_check" CHECK (("frequency" = ANY (ARRAY['daily'::"text", 'weekly'::"text"])))
);


--
-- Name: employer_verifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."employer_verifications" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "employer_id" "uuid" NOT NULL,
    "email_code" "text",
    "email_verified" boolean DEFAULT false NOT NULL,
    "email_verified_at" timestamp with time zone,
    "domain_email" "text",
    "domain_code" "text",
    "domain_verified" boolean DEFAULT false NOT NULL,
    "domain_verified_at" timestamp with time zone,
    "linkedin_url" "text",
    "gst_number" "text",
    "identity_submitted" boolean DEFAULT false NOT NULL,
    "identity_submitted_at" timestamp with time zone,
    "status" "text" DEFAULT 'in_progress'::"text" NOT NULL,
    "admin_notes" "text",
    "reviewed_at" timestamp with time zone,
    "reviewed_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "employer_verifications_status_check" CHECK (("status" = ANY (ARRAY['in_progress'::"text", 'submitted'::"text", 'approved'::"text", 'rejected'::"text"])))
);


--
-- Name: freelance_bids; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."freelance_bids" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "project_id" "uuid" NOT NULL,
    "freelancer_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "proposed_price" integer NOT NULL,
    "delivery_days" integer NOT NULL,
    "cover_message" "text" NOT NULL,
    "portfolio_url" "text",
    "status" "text" DEFAULT 'pending'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "chk_bid_positive_days" CHECK (("delivery_days" > 0)),
    CONSTRAINT "chk_bid_positive_price" CHECK (("proposed_price" > 0)),
    CONSTRAINT "freelance_bids_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'awarded'::"text", 'rejected'::"text"])))
);


--
-- Name: freelance_projects; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."freelance_projects" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "client_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "title" "text" NOT NULL,
    "description" "text" NOT NULL,
    "required_skills" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "budget_min" integer NOT NULL,
    "budget_max" integer NOT NULL,
    "deadline" "date",
    "category" "text" NOT NULL,
    "status" "text" DEFAULT 'open'::"text" NOT NULL,
    "awarded_bid_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "seed_bid_count" integer DEFAULT 0 NOT NULL,
    "expires_at" timestamp with time zone,
    "escrow_status" "text" DEFAULT 'pending'::"text",
    CONSTRAINT "freelance_projects_escrow_status_check" CHECK (("escrow_status" = ANY (ARRAY['pending'::"text", 'funded'::"text", 'released'::"text", 'refunded'::"text"]))),
    CONSTRAINT "freelance_projects_status_check" CHECK (("status" = ANY (ARRAY['open'::"text", 'awarded'::"text", 'closed'::"text"])))
);


--
-- Name: profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "id" "uuid" NOT NULL,
    "email" "text" NOT NULL,
    "full_name" "text",
    "role" "public"."user_role" DEFAULT 'job_seeker'::"public"."user_role" NOT NULL,
    "phone" "text",
    "avatar_url" "text",
    "bio" "text",
    "location" "text",
    "skills" "text"[] DEFAULT '{}'::"text"[],
    "experience_years" integer DEFAULT 0,
    "desired_role" "text",
    "desired_salary_min" integer,
    "desired_salary_max" integer,
    "company_name" "text",
    "company_website" "text",
    "company_description" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "employee_count" integer,
    "founded_year" integer,
    "banner_url" "text",
    "headline" "text",
    "hourly_rate" numeric(10,2),
    "availability" "text" DEFAULT 'available'::"text",
    "is_verified" boolean DEFAULT false NOT NULL,
    "verification_status" "text" DEFAULT 'unverified'::"text" NOT NULL,
    "verification_rejected_reason" "text",
    "notification_preferences" "jsonb" DEFAULT '{"follower": true, "interview": true, "job_match": true, "bid_status": true, "new_message": true, "application_status": true}'::"jsonb" NOT NULL,
    "default_resume_url" "text",
    "quick_apply_expected_salary" integer,
    "ai_tone" "text" DEFAULT 'Professional'::"text",
    "trust_score" smallint DEFAULT 50,
    "account_status" "text" DEFAULT 'active'::"text",
    "is_email_verified" boolean DEFAULT false,
    "is_phone_verified" boolean DEFAULT false,
    "is_identity_verified" boolean DEFAULT false,
    "risk_flags" "jsonb" DEFAULT '[]'::"jsonb",
    "last_login_at" timestamp with time zone,
    "last_login_ip" "inet",
    "failed_login_count" integer DEFAULT 0,
    "created_by_admin" boolean DEFAULT false,
    "verified_jobs_count" integer DEFAULT 0 NOT NULL,
    "phone_verified_at" timestamp with time zone,
    "phone_country_code" "text",
    "country_code" "text",
    "country_name" "text",
    "state" "text",
    "city" "text",
    CONSTRAINT "profiles_account_status_check" CHECK (("account_status" = ANY (ARRAY['active'::"text", 'suspended'::"text", 'banned'::"text", 'under_review'::"text"]))),
    CONSTRAINT "profiles_availability_check" CHECK (("availability" = ANY (ARRAY['available'::"text", 'busy'::"text", 'open_to_work'::"text"]))),
    CONSTRAINT "profiles_trust_score_check" CHECK ((("trust_score" >= 0) AND ("trust_score" <= 100))),
    CONSTRAINT "profiles_verification_status_check" CHECK (("verification_status" = ANY (ARRAY['unverified'::"text", 'pending'::"text", 'verified'::"text", 'rejected'::"text"])))
);


--
-- Name: freelance_projects_with_bid_count; Type: VIEW; Schema: public; Owner: -
--

CREATE OR REPLACE VIEW "public"."freelance_projects_with_bid_count" AS
 SELECT "fp"."id",
    "fp"."client_id",
    "fp"."title",
    "fp"."description",
    "fp"."required_skills",
    "fp"."budget_min",
    "fp"."budget_max",
    "fp"."deadline",
    "fp"."expires_at",
    "fp"."category",
    "fp"."status",
    "fp"."awarded_bid_id",
    "fp"."created_at",
    "fp"."updated_at",
    "fp"."seed_bid_count",
    (COALESCE("b"."bid_count", 0) + "fp"."seed_bid_count") AS "bid_count",
    "jsonb_build_object"('id', "p"."id", 'full_name', "p"."full_name", 'company_name', "p"."company_name", 'avatar_url', "p"."avatar_url", 'location', "p"."location") AS "profiles"
   FROM (("public"."freelance_projects" "fp"
     LEFT JOIN ( SELECT "freelance_bids"."project_id",
            ("count"(*))::integer AS "bid_count"
           FROM "public"."freelance_bids"
          GROUP BY "freelance_bids"."project_id") "b" ON (("b"."project_id" = "fp"."id")))
     LEFT JOIN "public"."profiles" "p" ON (("p"."id" = "fp"."client_id")));


--
-- Name: interview_bookings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."interview_bookings" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "slot_id" "uuid" NOT NULL,
    "application_id" "uuid" NOT NULL,
    "applicant_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "status" "text" DEFAULT 'confirmed'::"text" NOT NULL,
    "seeker_notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "interview_bookings_status_check" CHECK (("status" = ANY (ARRAY['confirmed'::"text", 'cancelled'::"text"])))
);


--
-- Name: interview_slots; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."interview_slots" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "employer_id" "uuid" NOT NULL,
    "job_id" "uuid" NOT NULL,
    "start_time" timestamp with time zone NOT NULL,
    "end_time" timestamp with time zone NOT NULL,
    "notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "valid_slot_times" CHECK (("end_time" > "start_time"))
);


--
-- Name: job_alerts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."job_alerts" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "keywords" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "category" "text",
    "frequency" "text" DEFAULT 'instant'::"text" NOT NULL,
    "active" boolean DEFAULT true NOT NULL,
    "last_sent_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "name" "text",
    "location" "text",
    "salary_min" integer,
    "salary_max" integer,
    "notification_count" integer DEFAULT 0 NOT NULL,
    CONSTRAINT "job_alerts_frequency_check" CHECK (("frequency" = ANY (ARRAY['instant'::"text", 'daily'::"text"])))
);


--
-- Name: job_views; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."job_views" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "job_id" "uuid" NOT NULL,
    "viewer_id" "uuid",
    "viewed_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: jobs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."jobs" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "employer_id" "uuid" NOT NULL,
    "title" "text" NOT NULL,
    "description" "text" NOT NULL,
    "requirements" "text",
    "salary_min" integer,
    "salary_max" integer,
    "location" "text" NOT NULL,
    "category" "text" NOT NULL,
    "experience_level" "public"."experience_level" DEFAULT 'mid'::"public"."experience_level" NOT NULL,
    "status" "public"."job_status" DEFAULT 'active'::"public"."job_status" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "slug" "text"
);


--
-- Name: live_marketplace_applications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."live_marketplace_applications" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "task_id" "text" NOT NULL,
    "task_title" "text" NOT NULL,
    "task_company" "text" NOT NULL,
    "task_category" "text" NOT NULL,
    "task_reward" integer NOT NULL,
    "task_time" integer NOT NULL,
    "task_type" "text" NOT NULL,
    "status" "text" DEFAULT 'under_review'::"text" NOT NULL,
    "has_unread_notification" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "proof_text" "text",
    "proof_file_url" "text",
    "proof_submitted_at" timestamp with time zone,
    "payment_status" "text" DEFAULT 'pending'::"text" NOT NULL,
    CONSTRAINT "live_marketplace_applications_status_check" CHECK (("status" = ANY (ARRAY['under_review'::"text", 'approved'::"text", 'rejected'::"text"])))
);


--
-- Name: messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."messages" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "conversation_id" "uuid" NOT NULL,
    "sender_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "content" "text" NOT NULL,
    "read_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "messages_content_check" CHECK ((("char_length"("content") > 0) AND ("char_length"("content") <= 4000)))
);

ALTER TABLE ONLY "public"."messages" REPLICA IDENTITY FULL;


--
-- Name: micro_task_submissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."micro_task_submissions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "task_id" "uuid",
    "worker_id" "uuid",
    "submission_text" "text",
    "file_urls" "jsonb",
    "status" "text" DEFAULT 'pending'::"text",
    "feedback" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "micro_task_submissions_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'approved'::"text", 'rejected'::"text"])))
);


--
-- Name: micro_tasks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."micro_tasks" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "employer_id" "uuid",
    "title" "text" NOT NULL,
    "description" "text" NOT NULL,
    "category" "text" NOT NULL,
    "reward_amount" numeric(10,2) NOT NULL,
    "estimated_minutes" integer NOT NULL,
    "participants_needed" integer NOT NULL,
    "participants_completed" integer DEFAULT 0,
    "deadline" timestamp with time zone NOT NULL,
    "status" "text" DEFAULT 'active'::"text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "micro_tasks_status_check" CHECK (("status" = ANY (ARRAY['draft'::"text", 'pending_approval'::"text", 'active'::"text", 'completed'::"text", 'expired'::"text"])))
);


--
-- Name: msg91_webhook_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."msg91_webhook_events" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "event_id" "text" NOT NULL,
    "event_type" "text" NOT NULL,
    "mobile" "text",
    "payload" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."notifications" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "type" "text" DEFAULT 'info'::"text" NOT NULL,
    "title" "text" NOT NULL,
    "message" "text" DEFAULT ''::"text" NOT NULL,
    "link" "text",
    "read" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."orders" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid",
    "items" "jsonb" NOT NULL,
    "total_amount" numeric(12,2) NOT NULL,
    "currency" "text" DEFAULT 'inr'::"text" NOT NULL,
    "status" "public"."order_status" DEFAULT 'pending'::"public"."order_status" NOT NULL,
    "stripe_session_id" "text",
    "stripe_payment_intent_id" "text",
    "customer_email" "text",
    "customer_name" "text",
    "plan" "public"."subscription_plan",
    "completed_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "razorpay_order_id" "text",
    "razorpay_payment_id" "text"
);


--
-- Name: portfolio_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."portfolio_items" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "title" "text" NOT NULL,
    "description" "text",
    "url" "text",
    "image_url" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: push_subscriptions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."push_subscriptions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid",
    "endpoint" "text" NOT NULL,
    "subscription" "jsonb" NOT NULL,
    "user_agent" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: rate_limit_buckets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."rate_limit_buckets" (
    "key" "text" NOT NULL,
    "bucket" timestamp with time zone NOT NULL,
    "count" integer DEFAULT 0 NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: referral_clicks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."referral_clicks" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "referral_code" "text" NOT NULL,
    "job_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: referral_codes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."referral_codes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "code" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: referral_conversions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."referral_conversions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "referral_code" "text" NOT NULL,
    "referred_user_id" "uuid",
    "job_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: referral_points; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."referral_points" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "points" integer DEFAULT 0 NOT NULL,
    "transaction_type" "text" NOT NULL,
    "description" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "referral_points_transaction_type_check" CHECK (("transaction_type" = ANY (ARRAY['earned'::"text", 'redeemed'::"text"])))
);


--
-- Name: resumes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."resumes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "title" "text" DEFAULT 'My Resume'::"text" NOT NULL,
    "summary" "text",
    "work_experience" "jsonb" DEFAULT '[]'::"jsonb",
    "education" "jsonb" DEFAULT '[]'::"jsonb",
    "skills" "text"[] DEFAULT '{}'::"text"[],
    "certifications" "jsonb" DEFAULT '[]'::"jsonb",
    "file_url" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: rms_bookings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."rms_bookings" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "enquiry_id" "uuid",
    "skill_id" "uuid" NOT NULL,
    "provider_id" "uuid" NOT NULL,
    "customer_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "service_type" "text" NOT NULL,
    "amount" numeric(10,2) NOT NULL,
    "scheduled_at" timestamp with time zone,
    "notes" "text",
    "status" "text" DEFAULT 'pending'::"text" NOT NULL,
    "completed_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "review_id" "uuid",
    CONSTRAINT "rms_bookings_service_type_check" CHECK (("service_type" = ANY (ARRAY['hourly'::"text", 'daily'::"text", 'project'::"text"]))),
    CONSTRAINT "rms_bookings_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'confirmed'::"text", 'in_progress'::"text", 'completed'::"text", 'cancelled'::"text"])))
);


--
-- Name: rms_boosts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."rms_boosts" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "skill_id" "uuid" NOT NULL,
    "provider_id" "uuid" NOT NULL,
    "plan" "text" NOT NULL,
    "duration_days" integer NOT NULL,
    "starts_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "expires_at" timestamp with time zone NOT NULL,
    "is_active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "rms_boosts_plan_check" CHECK (("plan" = ANY (ARRAY['basic'::"text", 'premium'::"text", 'spotlight'::"text"])))
);


--
-- Name: rms_categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."rms_categories" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "slug" "text" NOT NULL,
    "icon" "text",
    "description" "text",
    "is_active" boolean DEFAULT true NOT NULL,
    "sort_order" integer DEFAULT 0 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: rms_enquiries; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."rms_enquiries" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "skill_id" "uuid" NOT NULL,
    "provider_id" "uuid" NOT NULL,
    "customer_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "message" "text" NOT NULL,
    "budget" numeric(10,2),
    "service_type" "text",
    "status" "text" DEFAULT 'pending'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "rms_enquiries_service_type_check" CHECK (("service_type" = ANY (ARRAY['hourly'::"text", 'daily'::"text", 'project'::"text"]))),
    CONSTRAINT "rms_enquiries_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'accepted'::"text", 'rejected'::"text", 'cancelled'::"text"])))
);


--
-- Name: rms_notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."rms_notifications" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "type" "text" NOT NULL,
    "title" "text" NOT NULL,
    "body" "text" NOT NULL,
    "data" "jsonb",
    "is_read" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: rms_orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."rms_orders" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid",
    "skill_id" "uuid",
    "booking_id" "uuid",
    "items" "jsonb" NOT NULL,
    "total_amount" numeric(12,2) NOT NULL,
    "currency" "text" DEFAULT 'inr'::"text" NOT NULL,
    "status" "public"."rms_order_status" DEFAULT 'pending'::"public"."rms_order_status" NOT NULL,
    "completed_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "razorpay_order_id" "text",
    "razorpay_payment_id" "text",
    "razorpay_signature" "text"
);


--
-- Name: rms_portfolios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."rms_portfolios" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "skill_id" "uuid" NOT NULL,
    "provider_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "title" "text" NOT NULL,
    "description" "text",
    "image_url" "text",
    "project_url" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: rms_reports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."rms_reports" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "reporter_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "reported_id" "uuid" NOT NULL,
    "skill_id" "uuid",
    "reason" "text" NOT NULL,
    "details" "text",
    "status" "text" DEFAULT 'pending'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "rms_reports_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'reviewed'::"text", 'resolved'::"text", 'dismissed'::"text"])))
);


--
-- Name: rms_reviews; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."rms_reviews" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "booking_id" "uuid" NOT NULL,
    "skill_id" "uuid" NOT NULL,
    "provider_id" "uuid" NOT NULL,
    "customer_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "rating" integer NOT NULL,
    "review_text" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "provider_reply" "text",
    "is_featured" boolean DEFAULT false,
    CONSTRAINT "rms_reviews_rating_check" CHECK ((("rating" >= 1) AND ("rating" <= 5)))
);


--
-- Name: rms_skills; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."rms_skills" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "provider_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "category_id" "uuid" NOT NULL,
    "title" "text" NOT NULL,
    "description" "text" NOT NULL,
    "experience_years" integer DEFAULT 0 NOT NULL,
    "hourly_price" numeric(10,2),
    "daily_price" numeric(10,2),
    "project_price" numeric(10,2),
    "location" "text",
    "is_online" boolean DEFAULT true NOT NULL,
    "is_offline" boolean DEFAULT false NOT NULL,
    "is_available_now" boolean DEFAULT false NOT NULL,
    "status" "text" DEFAULT 'pending'::"text" NOT NULL,
    "rejection_reason" "text",
    "avg_rating" numeric(3,2) DEFAULT 0 NOT NULL,
    "total_reviews" integer DEFAULT 0 NOT NULL,
    "total_bookings" integer DEFAULT 0 NOT NULL,
    "total_earnings" numeric(12,2) DEFAULT 0 NOT NULL,
    "tags" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "is_boosted" boolean DEFAULT false NOT NULL,
    "boost_expires_at" timestamp with time zone,
    "boost_plan" "text",
    "banner_url" "text",
    CONSTRAINT "rms_skills_boost_plan_check" CHECK (("boost_plan" = ANY (ARRAY['basic'::"text", 'premium'::"text", 'spotlight'::"text"]))),
    CONSTRAINT "rms_skills_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'active'::"text", 'draft'::"text", 'paused'::"text", 'rejected'::"text"])))
);


--
-- Name: saved_freelance_projects; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."saved_freelance_projects" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "project_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: saved_jobs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."saved_jobs" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "job_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: site_reviews; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."site_reviews" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "role" "text" NOT NULL,
    "location" "text" NOT NULL,
    "avatar_url" "text",
    "rating" smallint NOT NULL,
    "review_text" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "site_reviews_rating_check" CHECK ((("rating" >= 1) AND ("rating" <= 5)))
);


--
-- Name: skill_assessments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."skill_assessments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "skill_name" "text" NOT NULL,
    "description" "text",
    "category" "text",
    "passing_score" integer DEFAULT 70 NOT NULL,
    "duration_minutes" integer DEFAULT 10 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: skill_badges; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."skill_badges" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "assessment_id" "uuid" NOT NULL,
    "score" integer NOT NULL,
    "earned_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: skill_questions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."skill_questions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "assessment_id" "uuid" NOT NULL,
    "question_text" "text" NOT NULL,
    "options" "jsonb" NOT NULL,
    "correct_index" integer NOT NULL,
    "explanation" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: subscriptions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."subscriptions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "plan" "public"."subscription_plan" NOT NULL,
    "status" "public"."subscription_status" DEFAULT 'active'::"public"."subscription_status" NOT NULL,
    "stripe_session_id" "text",
    "applications_used" integer DEFAULT 0 NOT NULL,
    "bids_used" integer DEFAULT 0 NOT NULL,
    "current_period_start" timestamp with time zone DEFAULT "now"() NOT NULL,
    "current_period_end" timestamp with time zone DEFAULT ("now"() + '30 days'::interval) NOT NULL,
    "cancelled_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "razorpay_payment_id" "text",
    "expired_at" timestamp with time zone,
    "razorpay_subscription_id" "text"
);


--
-- Name: top_bidding_earners_daily; Type: VIEW; Schema: public; Owner: -
--

CREATE OR REPLACE VIEW "public"."top_bidding_earners_daily" AS
 SELECT "fb"."freelancer_id",
    "p"."full_name",
    "p"."avatar_url",
    "p"."skills",
    "count"(*) AS "bid_count",
    COALESCE("sum"("fb"."proposed_price"), (0)::bigint) AS "total_earned",
    "max"("fb"."created_at") AS "last_bid_at"
   FROM ("public"."freelance_bids" "fb"
     JOIN "public"."profiles" "p" ON (("p"."id" = "fb"."freelancer_id")))
  WHERE (("fb"."status" = 'awarded'::"text") AND ("fb"."created_at" >= ("now"() - '24:00:00'::interval)))
  GROUP BY "fb"."freelancer_id", "p"."full_name", "p"."avatar_url", "p"."skills"
  ORDER BY COALESCE("sum"("fb"."proposed_price"), (0)::bigint) DESC;


--
-- Name: top_bidding_earners_weekly; Type: VIEW; Schema: public; Owner: -
--

CREATE OR REPLACE VIEW "public"."top_bidding_earners_weekly" AS
 SELECT "fb"."freelancer_id",
    "p"."full_name",
    "p"."avatar_url",
    "p"."skills",
    "count"(*) AS "bid_count",
    COALESCE("sum"("fb"."proposed_price"), (0)::bigint) AS "total_earned",
    "max"("fb"."created_at") AS "last_bid_at"
   FROM ("public"."freelance_bids" "fb"
     JOIN "public"."profiles" "p" ON (("p"."id" = "fb"."freelancer_id")))
  WHERE (("fb"."status" = 'awarded'::"text") AND ("fb"."created_at" >= ("now"() - '7 days'::interval)))
  GROUP BY "fb"."freelancer_id", "p"."full_name", "p"."avatar_url", "p"."skills"
  ORDER BY COALESCE("sum"("fb"."proposed_price"), (0)::bigint) DESC;


--
-- Name: trending_industries; Type: VIEW; Schema: public; Owner: -
--

CREATE OR REPLACE VIEW "public"."trending_industries" AS
 SELECT "category",
    "count"(*) FILTER (WHERE ("created_at" >= ("now"() - '30 days'::interval))) AS "jobs_30d",
    "count"(*) AS "total_jobs"
   FROM "public"."jobs"
  WHERE (("status" = 'active'::"public"."job_status") AND ("category" IS NOT NULL))
  GROUP BY "category"
  ORDER BY ("count"(*) FILTER (WHERE ("created_at" >= ("now"() - '30 days'::interval)))) DESC
 LIMIT 3;


--
-- Name: trending_jobs; Type: VIEW; Schema: public; Owner: -
--

CREATE OR REPLACE VIEW "public"."trending_jobs" AS
SELECT
    NULL::"uuid" AS "id",
    NULL::"uuid" AS "employer_id",
    NULL::"text" AS "title",
    NULL::"text" AS "location",
    NULL::"text" AS "category",
    NULL::"public"."experience_level" AS "experience_level",
    NULL::integer AS "salary_min",
    NULL::integer AS "salary_max",
    NULL::"public"."job_status" AS "status",
    NULL::timestamp with time zone AS "created_at",
    NULL::timestamp with time zone AS "updated_at",
    NULL::integer AS "apply_count_week",
    NULL::"jsonb" AS "profiles";


--
-- Name: user_reports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."user_reports" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "reporter_id" "uuid",
    "reported_id" "uuid" NOT NULL,
    "reason" "text" NOT NULL,
    "status" "text" DEFAULT 'pending'::"text",
    "admin_notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "user_reports_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'reviewed'::"text", 'dismissed'::"text", 'actioned'::"text"])))
);


--
-- Name: wallet_transactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."wallet_transactions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "type" "public"."transaction_type" NOT NULL,
    "amount" numeric(12,2) NOT NULL,
    "balance_after" numeric(12,2) NOT NULL,
    "source_type" "public"."transaction_source_type" NOT NULL,
    "source_id" "uuid",
    "description" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: wallets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."wallets" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "balance" numeric(12,2) DEFAULT 0 NOT NULL,
    "total_earned" numeric(12,2) DEFAULT 0 NOT NULL,
    "total_withdrawn" numeric(12,2) DEFAULT 0 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "wallets_balance_check" CHECK (("balance" >= (0)::numeric)),
    CONSTRAINT "wallets_total_earned_check" CHECK (("total_earned" >= (0)::numeric)),
    CONSTRAINT "wallets_total_withdrawn_check" CHECK (("total_withdrawn" >= (0)::numeric))
);


--
-- Name: webhook_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."webhook_events" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "source" "text" DEFAULT 'razorpay'::"text" NOT NULL,
    "event_id" "text" NOT NULL,
    "event_type" "text" NOT NULL,
    "payload" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "processed_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


--
-- Name: withdrawal_requests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS "public"."withdrawal_requests" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "amount" numeric(12,2) NOT NULL,
    "method" "public"."withdrawal_method" NOT NULL,
    "upi_id" "text",
    "account_name" "text",
    "account_number" "text",
    "ifsc_code" "text",
    "bank_name" "text",
    "status" "public"."withdrawal_status" DEFAULT 'pending'::"public"."withdrawal_status" NOT NULL,
    "rejection_reason" "text",
    "admin_notes" "text",
    "processed_at" timestamp with time zone,
    "processed_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "withdrawal_requests_amount_check" CHECK (("amount" > (0)::numeric))
);


--
-- Name: ai_match_cache ai_match_cache_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'ai_match_cache_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'ai_match_cache'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."ai_match_cache"
    ADD CONSTRAINT "ai_match_cache_pkey" PRIMARY KEY ("user_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: app_releases app_releases_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'app_releases_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'app_releases'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."app_releases"
    ADD CONSTRAINT "app_releases_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: app_settings app_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'app_settings_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'app_settings'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."app_settings"
    ADD CONSTRAINT "app_settings_pkey" PRIMARY KEY ("key");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: applications applications_job_id_applicant_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'applications_job_id_applicant_id_key'
      AND n.nspname = 'public'
      AND c.relname = 'applications'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."applications"
    ADD CONSTRAINT "applications_job_id_applicant_id_key" UNIQUE ("job_id", "applicant_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: applications applications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'applications_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'applications'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."applications"
    ADD CONSTRAINT "applications_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: blog_posts blog_posts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'blog_posts_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'blog_posts'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."blog_posts"
    ADD CONSTRAINT "blog_posts_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: blog_posts blog_posts_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'blog_posts_slug_key'
      AND n.nspname = 'public'
      AND c.relname = 'blog_posts'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."blog_posts"
    ADD CONSTRAINT "blog_posts_slug_key" UNIQUE ("slug");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: chat_messages chat_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'chat_messages_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'chat_messages'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."chat_messages"
    ADD CONSTRAINT "chat_messages_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_follows company_follows_follower_id_employer_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'company_follows_follower_id_employer_id_key'
      AND n.nspname = 'public'
      AND c.relname = 'company_follows'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."company_follows"
    ADD CONSTRAINT "company_follows_follower_id_employer_id_key" UNIQUE ("follower_id", "employer_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_follows company_follows_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'company_follows_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'company_follows'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."company_follows"
    ADD CONSTRAINT "company_follows_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_profiles company_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'company_profiles_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'company_profiles'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."company_profiles"
    ADD CONSTRAINT "company_profiles_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_profiles company_profiles_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'company_profiles_slug_key'
      AND n.nspname = 'public'
      AND c.relname = 'company_profiles'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."company_profiles"
    ADD CONSTRAINT "company_profiles_slug_key" UNIQUE ("slug");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_reviews company_reviews_company_profile_id_reviewer_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'company_reviews_company_profile_id_reviewer_id_key'
      AND n.nspname = 'public'
      AND c.relname = 'company_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."company_reviews"
    ADD CONSTRAINT "company_reviews_company_profile_id_reviewer_id_key" UNIQUE ("company_profile_id", "reviewer_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_reviews company_reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'company_reviews_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'company_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."company_reviews"
    ADD CONSTRAINT "company_reviews_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: contact_messages contact_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'contact_messages_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'contact_messages'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."contact_messages"
    ADD CONSTRAINT "contact_messages_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: conversations conversations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'conversations_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'conversations'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."conversations"
    ADD CONSTRAINT "conversations_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: email_job_alerts email_job_alerts_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'email_job_alerts_email_key'
      AND n.nspname = 'public'
      AND c.relname = 'email_job_alerts'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."email_job_alerts"
    ADD CONSTRAINT "email_job_alerts_email_key" UNIQUE ("email");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: email_job_alerts email_job_alerts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'email_job_alerts_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'email_job_alerts'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."email_job_alerts"
    ADD CONSTRAINT "email_job_alerts_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: employer_verifications employer_verifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'employer_verifications_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'employer_verifications'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."employer_verifications"
    ADD CONSTRAINT "employer_verifications_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: freelance_bids freelance_bids_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'freelance_bids_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'freelance_bids'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."freelance_bids"
    ADD CONSTRAINT "freelance_bids_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: freelance_bids freelance_bids_project_id_freelancer_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'freelance_bids_project_id_freelancer_id_key'
      AND n.nspname = 'public'
      AND c.relname = 'freelance_bids'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."freelance_bids"
    ADD CONSTRAINT "freelance_bids_project_id_freelancer_id_key" UNIQUE ("project_id", "freelancer_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: freelance_projects freelance_projects_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'freelance_projects_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'freelance_projects'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."freelance_projects"
    ADD CONSTRAINT "freelance_projects_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: interview_bookings interview_bookings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'interview_bookings_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'interview_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."interview_bookings"
    ADD CONSTRAINT "interview_bookings_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: interview_slots interview_slots_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'interview_slots_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'interview_slots'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."interview_slots"
    ADD CONSTRAINT "interview_slots_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: job_alerts job_alerts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'job_alerts_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'job_alerts'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."job_alerts"
    ADD CONSTRAINT "job_alerts_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: job_views job_views_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'job_views_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'job_views'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."job_views"
    ADD CONSTRAINT "job_views_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: jobs jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'jobs_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'jobs'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."jobs"
    ADD CONSTRAINT "jobs_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: jobs jobs_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'jobs_slug_key'
      AND n.nspname = 'public'
      AND c.relname = 'jobs'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."jobs"
    ADD CONSTRAINT "jobs_slug_key" UNIQUE ("slug");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: live_marketplace_applications live_marketplace_applications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'live_marketplace_applications_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'live_marketplace_applications'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."live_marketplace_applications"
    ADD CONSTRAINT "live_marketplace_applications_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: live_marketplace_applications live_marketplace_applications_user_id_task_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'live_marketplace_applications_user_id_task_id_key'
      AND n.nspname = 'public'
      AND c.relname = 'live_marketplace_applications'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."live_marketplace_applications"
    ADD CONSTRAINT "live_marketplace_applications_user_id_task_id_key" UNIQUE ("user_id", "task_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: messages messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'messages_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'messages'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."messages"
    ADD CONSTRAINT "messages_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_task_submissions micro_task_submissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'micro_task_submissions_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'micro_task_submissions'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."micro_task_submissions"
    ADD CONSTRAINT "micro_task_submissions_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_task_submissions micro_task_submissions_task_id_worker_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'micro_task_submissions_task_id_worker_id_key'
      AND n.nspname = 'public'
      AND c.relname = 'micro_task_submissions'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."micro_task_submissions"
    ADD CONSTRAINT "micro_task_submissions_task_id_worker_id_key" UNIQUE ("task_id", "worker_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_tasks micro_tasks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'micro_tasks_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'micro_tasks'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."micro_tasks"
    ADD CONSTRAINT "micro_tasks_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: msg91_webhook_events msg91_webhook_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'msg91_webhook_events_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'msg91_webhook_events'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."msg91_webhook_events"
    ADD CONSTRAINT "msg91_webhook_events_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'notifications_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'notifications'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: interview_bookings one_booking_per_application; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'one_booking_per_application'
      AND n.nspname = 'public'
      AND c.relname = 'interview_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."interview_bookings"
    ADD CONSTRAINT "one_booking_per_application" UNIQUE ("application_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: interview_bookings one_booking_per_slot; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'one_booking_per_slot'
      AND n.nspname = 'public'
      AND c.relname = 'interview_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."interview_bookings"
    ADD CONSTRAINT "one_booking_per_slot" UNIQUE ("slot_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'orders_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'orders'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: orders orders_razorpay_order_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'orders_razorpay_order_id_key'
      AND n.nspname = 'public'
      AND c.relname = 'orders'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_razorpay_order_id_key" UNIQUE ("razorpay_order_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: orders orders_stripe_session_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'orders_stripe_session_id_key'
      AND n.nspname = 'public'
      AND c.relname = 'orders'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_stripe_session_id_key" UNIQUE ("stripe_session_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: portfolio_items portfolio_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'portfolio_items_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'portfolio_items'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."portfolio_items"
    ADD CONSTRAINT "portfolio_items_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: profiles profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'profiles_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'profiles'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: push_subscriptions push_subscriptions_endpoint_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'push_subscriptions_endpoint_key'
      AND n.nspname = 'public'
      AND c.relname = 'push_subscriptions'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."push_subscriptions"
    ADD CONSTRAINT "push_subscriptions_endpoint_key" UNIQUE ("endpoint");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: push_subscriptions push_subscriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'push_subscriptions_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'push_subscriptions'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."push_subscriptions"
    ADD CONSTRAINT "push_subscriptions_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rate_limit_buckets rate_limit_buckets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rate_limit_buckets_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'rate_limit_buckets'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rate_limit_buckets"
    ADD CONSTRAINT "rate_limit_buckets_pkey" PRIMARY KEY ("key", "bucket");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_clicks referral_clicks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'referral_clicks_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'referral_clicks'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."referral_clicks"
    ADD CONSTRAINT "referral_clicks_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_codes referral_codes_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'referral_codes_code_key'
      AND n.nspname = 'public'
      AND c.relname = 'referral_codes'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."referral_codes"
    ADD CONSTRAINT "referral_codes_code_key" UNIQUE ("code");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_codes referral_codes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'referral_codes_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'referral_codes'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."referral_codes"
    ADD CONSTRAINT "referral_codes_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_codes referral_codes_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'referral_codes_user_id_key'
      AND n.nspname = 'public'
      AND c.relname = 'referral_codes'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."referral_codes"
    ADD CONSTRAINT "referral_codes_user_id_key" UNIQUE ("user_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_conversions referral_conversions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'referral_conversions_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'referral_conversions'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."referral_conversions"
    ADD CONSTRAINT "referral_conversions_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_points referral_points_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'referral_points_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'referral_points'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."referral_points"
    ADD CONSTRAINT "referral_points_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: resumes resumes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'resumes_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'resumes'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."resumes"
    ADD CONSTRAINT "resumes_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_bookings rms_bookings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_bookings_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_bookings"
    ADD CONSTRAINT "rms_bookings_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_boosts rms_boosts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_boosts_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_boosts'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_boosts"
    ADD CONSTRAINT "rms_boosts_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_categories rms_categories_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_categories_name_key'
      AND n.nspname = 'public'
      AND c.relname = 'rms_categories'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_categories"
    ADD CONSTRAINT "rms_categories_name_key" UNIQUE ("name");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_categories rms_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_categories_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_categories'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_categories"
    ADD CONSTRAINT "rms_categories_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_categories rms_categories_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_categories_slug_key'
      AND n.nspname = 'public'
      AND c.relname = 'rms_categories'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_categories"
    ADD CONSTRAINT "rms_categories_slug_key" UNIQUE ("slug");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_enquiries rms_enquiries_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_enquiries_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_enquiries'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_enquiries"
    ADD CONSTRAINT "rms_enquiries_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_notifications rms_notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_notifications_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_notifications'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_notifications"
    ADD CONSTRAINT "rms_notifications_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_orders rms_orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_orders_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_orders'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_orders"
    ADD CONSTRAINT "rms_orders_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_orders rms_orders_razorpay_order_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_orders_razorpay_order_id_key'
      AND n.nspname = 'public'
      AND c.relname = 'rms_orders'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_orders"
    ADD CONSTRAINT "rms_orders_razorpay_order_id_key" UNIQUE ("razorpay_order_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_portfolios rms_portfolios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_portfolios_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_portfolios'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_portfolios"
    ADD CONSTRAINT "rms_portfolios_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_reports rms_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_reports_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_reports'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_reports"
    ADD CONSTRAINT "rms_reports_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_reviews rms_reviews_booking_id_customer_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_reviews_booking_id_customer_id_key'
      AND n.nspname = 'public'
      AND c.relname = 'rms_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_reviews"
    ADD CONSTRAINT "rms_reviews_booking_id_customer_id_key" UNIQUE ("booking_id", "customer_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_reviews rms_reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_reviews_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_reviews"
    ADD CONSTRAINT "rms_reviews_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_skills rms_skills_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_skills_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_skills'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_skills"
    ADD CONSTRAINT "rms_skills_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: saved_freelance_projects saved_freelance_projects_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'saved_freelance_projects_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'saved_freelance_projects'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."saved_freelance_projects"
    ADD CONSTRAINT "saved_freelance_projects_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: saved_freelance_projects saved_freelance_projects_user_id_project_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'saved_freelance_projects_user_id_project_id_key'
      AND n.nspname = 'public'
      AND c.relname = 'saved_freelance_projects'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."saved_freelance_projects"
    ADD CONSTRAINT "saved_freelance_projects_user_id_project_id_key" UNIQUE ("user_id", "project_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: saved_jobs saved_jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'saved_jobs_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'saved_jobs'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."saved_jobs"
    ADD CONSTRAINT "saved_jobs_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: saved_jobs saved_jobs_user_id_job_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'saved_jobs_user_id_job_id_key'
      AND n.nspname = 'public'
      AND c.relname = 'saved_jobs'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."saved_jobs"
    ADD CONSTRAINT "saved_jobs_user_id_job_id_key" UNIQUE ("user_id", "job_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: site_reviews site_reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'site_reviews_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'site_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."site_reviews"
    ADD CONSTRAINT "site_reviews_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: skill_assessments skill_assessments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'skill_assessments_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'skill_assessments'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."skill_assessments"
    ADD CONSTRAINT "skill_assessments_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: skill_assessments skill_assessments_skill_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'skill_assessments_skill_name_key'
      AND n.nspname = 'public'
      AND c.relname = 'skill_assessments'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."skill_assessments"
    ADD CONSTRAINT "skill_assessments_skill_name_key" UNIQUE ("skill_name");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: skill_badges skill_badges_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'skill_badges_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'skill_badges'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."skill_badges"
    ADD CONSTRAINT "skill_badges_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: skill_badges skill_badges_user_id_assessment_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'skill_badges_user_id_assessment_id_key'
      AND n.nspname = 'public'
      AND c.relname = 'skill_badges'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."skill_badges"
    ADD CONSTRAINT "skill_badges_user_id_assessment_id_key" UNIQUE ("user_id", "assessment_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: skill_questions skill_questions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'skill_questions_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'skill_questions'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."skill_questions"
    ADD CONSTRAINT "skill_questions_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: subscriptions subscriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'subscriptions_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'subscriptions'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."subscriptions"
    ADD CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: conversations unique_pair; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'unique_pair'
      AND n.nspname = 'public'
      AND c.relname = 'conversations'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."conversations"
    ADD CONSTRAINT "unique_pair" UNIQUE ("participant_a", "participant_b");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: user_reports user_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'user_reports_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'user_reports'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."user_reports"
    ADD CONSTRAINT "user_reports_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: wallet_transactions wallet_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'wallet_transactions_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'wallet_transactions'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."wallet_transactions"
    ADD CONSTRAINT "wallet_transactions_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: wallets wallets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'wallets_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'wallets'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."wallets"
    ADD CONSTRAINT "wallets_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: wallets wallets_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'wallets_user_id_key'
      AND n.nspname = 'public'
      AND c.relname = 'wallets'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."wallets"
    ADD CONSTRAINT "wallets_user_id_key" UNIQUE ("user_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: webhook_events webhook_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'webhook_events_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'webhook_events'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."webhook_events"
    ADD CONSTRAINT "webhook_events_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: webhook_events webhook_events_source_event_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'webhook_events_source_event_id_key'
      AND n.nspname = 'public'
      AND c.relname = 'webhook_events'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."webhook_events"
    ADD CONSTRAINT "webhook_events_source_event_id_key" UNIQUE ("source", "event_id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: withdrawal_requests withdrawal_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'withdrawal_requests_pkey'
      AND n.nspname = 'public'
      AND c.relname = 'withdrawal_requests'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."withdrawal_requests"
    ADD CONSTRAINT "withdrawal_requests_pkey" PRIMARY KEY ("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: app_releases_latest_platform; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX IF NOT EXISTS "app_releases_latest_platform" ON "public"."app_releases" USING "btree" ("platform") WHERE ("is_latest" = true);


--
-- Name: app_releases_platform_latest; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "app_releases_platform_latest" ON "public"."app_releases" USING "btree" ("platform", "is_latest", "created_at" DESC);


--
-- Name: conversations_last_message_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "conversations_last_message_at_idx" ON "public"."conversations" USING "btree" ("last_message_at" DESC);


--
-- Name: conversations_participant_a_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "conversations_participant_a_idx" ON "public"."conversations" USING "btree" ("participant_a");


--
-- Name: conversations_participant_b_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "conversations_participant_b_idx" ON "public"."conversations" USING "btree" ("participant_b");


--
-- Name: employer_verifications_active_unique; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX IF NOT EXISTS "employer_verifications_active_unique" ON "public"."employer_verifications" USING "btree" ("employer_id") WHERE ("status" = ANY (ARRAY['in_progress'::"text", 'submitted'::"text"]));


--
-- Name: idx_applications_applicant_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_applications_applicant_created" ON "public"."applications" USING "btree" ("applicant_id", "created_at" DESC);


--
-- Name: idx_blog_posts_category; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_blog_posts_category" ON "public"."blog_posts" USING "btree" ("category");


--
-- Name: idx_blog_posts_publish_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_blog_posts_publish_date" ON "public"."blog_posts" USING "btree" ("publish_date" DESC);


--
-- Name: idx_blog_posts_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_blog_posts_status" ON "public"."blog_posts" USING "btree" ("status");


--
-- Name: idx_company_follows_employer; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_company_follows_employer" ON "public"."company_follows" USING "btree" ("employer_id");


--
-- Name: idx_company_follows_follower; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_company_follows_follower" ON "public"."company_follows" USING "btree" ("follower_id");


--
-- Name: idx_email_job_alerts_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_email_job_alerts_active" ON "public"."email_job_alerts" USING "btree" ("active") WHERE ("active" = true);


--
-- Name: idx_email_job_alerts_email; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_email_job_alerts_email" ON "public"."email_job_alerts" USING "btree" ("email");


--
-- Name: idx_fb_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_fb_created_at" ON "public"."freelance_bids" USING "btree" ("created_at" DESC);


--
-- Name: idx_fb_freelancer; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_fb_freelancer" ON "public"."freelance_bids" USING "btree" ("freelancer_id");


--
-- Name: idx_fb_project; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_fb_project" ON "public"."freelance_bids" USING "btree" ("project_id");


--
-- Name: idx_fp_category; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_fp_category" ON "public"."freelance_projects" USING "btree" ("category");


--
-- Name: idx_fp_client; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_fp_client" ON "public"."freelance_projects" USING "btree" ("client_id");


--
-- Name: idx_fp_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_fp_created_at" ON "public"."freelance_projects" USING "btree" ("created_at" DESC);


--
-- Name: idx_fp_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_fp_status" ON "public"."freelance_projects" USING "btree" ("status");


--
-- Name: idx_interview_bookings_app_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_interview_bookings_app_id" ON "public"."interview_bookings" USING "btree" ("application_id");


--
-- Name: idx_interview_bookings_applicant; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_interview_bookings_applicant" ON "public"."interview_bookings" USING "btree" ("applicant_id");


--
-- Name: idx_interview_bookings_slot_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_interview_bookings_slot_id" ON "public"."interview_bookings" USING "btree" ("slot_id");


--
-- Name: idx_interview_slots_employer_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_interview_slots_employer_id" ON "public"."interview_slots" USING "btree" ("employer_id");


--
-- Name: idx_interview_slots_job_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_interview_slots_job_id" ON "public"."interview_slots" USING "btree" ("job_id");


--
-- Name: idx_job_alerts_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_job_alerts_active" ON "public"."job_alerts" USING "btree" ("active") WHERE ("active" = true);


--
-- Name: idx_job_alerts_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_job_alerts_user_id" ON "public"."job_alerts" USING "btree" ("user_id");


--
-- Name: idx_job_views_job_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_job_views_job_id" ON "public"."job_views" USING "btree" ("job_id");


--
-- Name: idx_jobs_employer; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_jobs_employer" ON "public"."jobs" USING "btree" ("employer_id");


--
-- Name: idx_jobs_status_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_jobs_status_created" ON "public"."jobs" USING "btree" ("status", "created_at" DESC);


--
-- Name: idx_messages_unread; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_messages_unread" ON "public"."messages" USING "btree" ("conversation_id", "sender_id") WHERE ("read_at" IS NULL);


--
-- Name: idx_notifications_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_notifications_created_at" ON "public"."notifications" USING "btree" ("created_at" DESC);


--
-- Name: idx_notifications_read; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_notifications_read" ON "public"."notifications" USING "btree" ("user_id", "read");


--
-- Name: idx_notifications_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_notifications_user_id" ON "public"."notifications" USING "btree" ("user_id");


--
-- Name: idx_profiles_email; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_profiles_email" ON "public"."profiles" USING "btree" ("email");


--
-- Name: idx_profiles_notif_prefs; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_profiles_notif_prefs" ON "public"."profiles" USING "gin" ("notification_preferences");


--
-- Name: idx_profiles_role; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_profiles_role" ON "public"."profiles" USING "btree" ("role");


--
-- Name: idx_referral_clicks_code; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_referral_clicks_code" ON "public"."referral_clicks" USING "btree" ("referral_code");


--
-- Name: idx_referral_conversions_code; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_referral_conversions_code" ON "public"."referral_conversions" USING "btree" ("referral_code");


--
-- Name: idx_rms_boosts_skill; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_rms_boosts_skill" ON "public"."rms_boosts" USING "btree" ("skill_id", "is_active");


--
-- Name: idx_rms_orders_booking_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_rms_orders_booking_id" ON "public"."rms_orders" USING "btree" ("booking_id");


--
-- Name: idx_rms_orders_razorpay; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_rms_orders_razorpay" ON "public"."rms_orders" USING "btree" ("razorpay_order_id");


--
-- Name: idx_rms_orders_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_rms_orders_status" ON "public"."rms_orders" USING "btree" ("status");


--
-- Name: idx_rms_orders_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_rms_orders_user_id" ON "public"."rms_orders" USING "btree" ("user_id");


--
-- Name: idx_rms_skills_boost; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "idx_rms_skills_boost" ON "public"."rms_skills" USING "btree" ("is_boosted" DESC, "boost_expires_at") WHERE ("is_boosted" = true);


--
-- Name: job_views_job_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "job_views_job_id_idx" ON "public"."job_views" USING "btree" ("job_id");


--
-- Name: job_views_unique_user_job; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX IF NOT EXISTS "job_views_unique_user_job" ON "public"."job_views" USING "btree" ("job_id", "viewer_id") WHERE ("viewer_id" IS NOT NULL);


--
-- Name: job_views_viewed_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "job_views_viewed_at_idx" ON "public"."job_views" USING "btree" ("viewed_at");


--
-- Name: job_views_viewer_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "job_views_viewer_id_idx" ON "public"."job_views" USING "btree" ("viewer_id");


--
-- Name: messages_conversation_id_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "messages_conversation_id_created_at_idx" ON "public"."messages" USING "btree" ("conversation_id", "created_at");


--
-- Name: messages_sender_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "messages_sender_id_idx" ON "public"."messages" USING "btree" ("sender_id");


--
-- Name: msg91_webhook_events_event_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX IF NOT EXISTS "msg91_webhook_events_event_id_idx" ON "public"."msg91_webhook_events" USING "btree" ("event_id");


--
-- Name: orders_razorpay_order_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "orders_razorpay_order_id_idx" ON "public"."orders" USING "btree" ("razorpay_order_id");


--
-- Name: orders_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "orders_status_idx" ON "public"."orders" USING "btree" ("status");


--
-- Name: orders_stripe_session_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "orders_stripe_session_id_idx" ON "public"."orders" USING "btree" ("stripe_session_id");


--
-- Name: orders_user_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "orders_user_id_idx" ON "public"."orders" USING "btree" ("user_id");


--
-- Name: portfolio_items_user_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "portfolio_items_user_id_idx" ON "public"."portfolio_items" USING "btree" ("user_id");


--
-- Name: profiles_phone_unique_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX IF NOT EXISTS "profiles_phone_unique_idx" ON "public"."profiles" USING "btree" ("phone") WHERE ("phone" IS NOT NULL);


--
-- Name: push_subscriptions_endpoint_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "push_subscriptions_endpoint_idx" ON "public"."push_subscriptions" USING "btree" ("endpoint");


--
-- Name: push_subscriptions_user_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "push_subscriptions_user_id_idx" ON "public"."push_subscriptions" USING "btree" ("user_id");


--
-- Name: rms_bookings_customer_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "rms_bookings_customer_id_idx" ON "public"."rms_bookings" USING "btree" ("customer_id");


--
-- Name: rms_bookings_provider_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "rms_bookings_provider_id_idx" ON "public"."rms_bookings" USING "btree" ("provider_id");


--
-- Name: rms_enquiries_customer_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "rms_enquiries_customer_id_idx" ON "public"."rms_enquiries" USING "btree" ("customer_id");


--
-- Name: rms_enquiries_provider_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "rms_enquiries_provider_id_idx" ON "public"."rms_enquiries" USING "btree" ("provider_id");


--
-- Name: rms_notifications_user_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "rms_notifications_user_id_idx" ON "public"."rms_notifications" USING "btree" ("user_id");


--
-- Name: rms_reviews_skill_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "rms_reviews_skill_id_idx" ON "public"."rms_reviews" USING "btree" ("skill_id");


--
-- Name: rms_skills_category_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "rms_skills_category_id_idx" ON "public"."rms_skills" USING "btree" ("category_id");


--
-- Name: rms_skills_is_available_now_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "rms_skills_is_available_now_idx" ON "public"."rms_skills" USING "btree" ("is_available_now");


--
-- Name: rms_skills_provider_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "rms_skills_provider_id_idx" ON "public"."rms_skills" USING "btree" ("provider_id");


--
-- Name: rms_skills_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "rms_skills_status_idx" ON "public"."rms_skills" USING "btree" ("status");


--
-- Name: subscriptions_razorpay_sub_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "subscriptions_razorpay_sub_id_idx" ON "public"."subscriptions" USING "btree" ("razorpay_subscription_id");


--
-- Name: subscriptions_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "subscriptions_status_idx" ON "public"."subscriptions" USING "btree" ("status");


--
-- Name: subscriptions_user_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "subscriptions_user_id_idx" ON "public"."subscriptions" USING "btree" ("user_id");


--
-- Name: uq_freelance_bids_freelancer_project; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX IF NOT EXISTS "uq_freelance_bids_freelancer_project" ON "public"."freelance_bids" USING "btree" ("freelancer_id", "project_id");


--
-- Name: webhook_events_event_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "webhook_events_event_id_idx" ON "public"."webhook_events" USING "btree" ("event_id");


--
-- Name: webhook_events_event_type_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX IF NOT EXISTS "webhook_events_event_type_idx" ON "public"."webhook_events" USING "btree" ("event_type");


--
-- Name: trending_jobs _RETURN; Type: RULE; Schema: public; Owner: -
--

CREATE OR REPLACE VIEW "public"."trending_jobs" AS
 SELECT "j"."id",
    "j"."employer_id",
    "j"."title",
    "j"."location",
    "j"."category",
    "j"."experience_level",
    "j"."salary_min",
    "j"."salary_max",
    "j"."status",
    "j"."created_at",
    "j"."updated_at",
    ("count"("a"."id"))::integer AS "apply_count_week",
    "jsonb_build_object"('id', "p"."id", 'full_name', "p"."full_name", 'company_name', "p"."company_name", 'avatar_url', "p"."avatar_url", 'location', "p"."location") AS "profiles"
   FROM (("public"."jobs" "j"
     LEFT JOIN "public"."applications" "a" ON ((("a"."job_id" = "j"."id") AND ("a"."created_at" >= ("now"() - '7 days'::interval)))))
     LEFT JOIN "public"."profiles" "p" ON (("p"."id" = "j"."employer_id")))
  WHERE ("j"."status" = 'active'::"public"."job_status")
  GROUP BY "j"."id", "p"."id"
  ORDER BY (("count"("a"."id"))::integer) DESC, "j"."created_at" DESC;


--
-- Name: applications applications_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "applications_updated_at" BEFORE UPDATE ON "public"."applications" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at"();


--
-- Name: employer_verifications employer_verifications_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "employer_verifications_updated_at" BEFORE UPDATE ON "public"."employer_verifications" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();


--
-- Name: withdrawal_requests handle_withdrawal_request_trigger; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "handle_withdrawal_request_trigger" BEFORE INSERT OR UPDATE ON "public"."withdrawal_requests" FOR EACH ROW EXECUTE FUNCTION "public"."handle_withdrawal_request"();


--
-- Name: jobs jobs_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "jobs_updated_at" BEFORE UPDATE ON "public"."jobs" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at"();


--
-- Name: employer_verifications on_verification_status_change; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "on_verification_status_change" AFTER UPDATE OF "status" ON "public"."employer_verifications" FOR EACH ROW WHEN (("old"."status" IS DISTINCT FROM "new"."status")) EXECUTE FUNCTION "public"."sync_employer_verification_status"();


--
-- Name: profiles profiles_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "profiles_updated_at" BEFORE UPDATE ON "public"."profiles" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at"();


--
-- Name: resumes resumes_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "resumes_updated_at" BEFORE UPDATE ON "public"."resumes" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at"();


--
-- Name: rms_bookings rms_bookings_refresh; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "rms_bookings_refresh" AFTER INSERT OR UPDATE ON "public"."rms_bookings" FOR EACH ROW EXECUTE FUNCTION "public"."refresh_skill_bookings"();


--
-- Name: rms_bookings rms_bookings_updated; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "rms_bookings_updated" BEFORE UPDATE ON "public"."rms_bookings" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();


--
-- Name: rms_enquiries rms_enquiries_updated; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "rms_enquiries_updated" BEFORE UPDATE ON "public"."rms_enquiries" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();


--
-- Name: rms_reviews rms_review_link; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "rms_review_link" AFTER INSERT ON "public"."rms_reviews" FOR EACH ROW EXECUTE FUNCTION "public"."link_review_to_booking"();


--
-- Name: rms_reviews rms_reviews_refresh; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "rms_reviews_refresh" AFTER INSERT OR DELETE ON "public"."rms_reviews" FOR EACH ROW EXECUTE FUNCTION "public"."refresh_skill_rating"();


--
-- Name: rms_skills rms_skills_updated; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "rms_skills_updated" BEFORE UPDATE ON "public"."rms_skills" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();


--
-- Name: freelance_bids trg_bid_rate_limit; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "trg_bid_rate_limit" BEFORE INSERT ON "public"."freelance_bids" FOR EACH ROW EXECUTE FUNCTION "public"."enforce_bid_rate_limit"();


--
-- Name: freelance_bids trg_bid_status_notify; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "trg_bid_status_notify" AFTER UPDATE OF "status" ON "public"."freelance_bids" FOR EACH ROW EXECUTE FUNCTION "public"."notify_bid_status_change"();


--
-- Name: freelance_projects trg_fp_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "trg_fp_updated_at" BEFORE UPDATE ON "public"."freelance_projects" FOR EACH ROW EXECUTE FUNCTION "public"."touch_updated_at"();


--
-- Name: jobs trg_job_match_notify; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "trg_job_match_notify" AFTER INSERT ON "public"."jobs" FOR EACH ROW EXECUTE FUNCTION "public"."notify_job_match"();


--
-- Name: applications trg_notify_application_status; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "trg_notify_application_status" AFTER UPDATE ON "public"."applications" FOR EACH ROW EXECUTE FUNCTION "public"."notify_on_application_status_change"();


--
-- Name: freelance_bids trg_notify_bid_status; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "trg_notify_bid_status" AFTER UPDATE ON "public"."freelance_bids" FOR EACH ROW EXECUTE FUNCTION "public"."notify_on_bid_status_change"();


--
-- Name: freelance_bids trg_notify_employer_bid_milestone; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "trg_notify_employer_bid_milestone" AFTER INSERT ON "public"."freelance_bids" FOR EACH ROW EXECUTE FUNCTION "public"."notify_employer_bid_milestone"();


--
-- Name: freelance_bids trg_prevent_self_bid; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "trg_prevent_self_bid" BEFORE INSERT OR UPDATE ON "public"."freelance_bids" FOR EACH ROW EXECUTE FUNCTION "public"."prevent_self_bid"();


--
-- Name: rms_reviews trg_stamp_booking_review_id; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "trg_stamp_booking_review_id" AFTER INSERT ON "public"."rms_reviews" FOR EACH ROW EXECUTE FUNCTION "public"."stamp_booking_review_id"();


--
-- Name: rms_reviews trg_sync_skill_rating; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "trg_sync_skill_rating" AFTER INSERT OR DELETE OR UPDATE ON "public"."rms_reviews" FOR EACH ROW EXECUTE FUNCTION "public"."sync_skill_rating"();


--
-- Name: wallets wallets_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "wallets_updated_at" BEFORE UPDATE ON "public"."wallets" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();


--
-- Name: withdrawal_requests withdrawal_requests_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE OR REPLACE TRIGGER "withdrawal_requests_updated_at" BEFORE UPDATE ON "public"."withdrawal_requests" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();


--
-- Name: ai_match_cache ai_match_cache_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'ai_match_cache_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'ai_match_cache'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."ai_match_cache"
    ADD CONSTRAINT "ai_match_cache_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: app_releases app_releases_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'app_releases_created_by_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'app_releases'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."app_releases"
    ADD CONSTRAINT "app_releases_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "auth"."users"("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: app_settings app_settings_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'app_settings_updated_by_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'app_settings'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."app_settings"
    ADD CONSTRAINT "app_settings_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: applications applications_applicant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'applications_applicant_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'applications'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."applications"
    ADD CONSTRAINT "applications_applicant_id_fkey" FOREIGN KEY ("applicant_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: applications applications_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'applications_job_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'applications'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."applications"
    ADD CONSTRAINT "applications_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: applications applications_resume_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'applications_resume_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'applications'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."applications"
    ADD CONSTRAINT "applications_resume_id_fkey" FOREIGN KEY ("resume_id") REFERENCES "public"."resumes"("id") ON DELETE SET NULL;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: blog_posts blog_posts_author_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'blog_posts_author_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'blog_posts'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."blog_posts"
    ADD CONSTRAINT "blog_posts_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "public"."profiles"("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: chat_messages chat_messages_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'chat_messages_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'chat_messages'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."chat_messages"
    ADD CONSTRAINT "chat_messages_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_follows company_follows_employer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'company_follows_employer_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'company_follows'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."company_follows"
    ADD CONSTRAINT "company_follows_employer_id_fkey" FOREIGN KEY ("employer_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_follows company_follows_follower_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'company_follows_follower_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'company_follows'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."company_follows"
    ADD CONSTRAINT "company_follows_follower_id_fkey" FOREIGN KEY ("follower_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_profiles company_profiles_employer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'company_profiles_employer_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'company_profiles'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."company_profiles"
    ADD CONSTRAINT "company_profiles_employer_id_fkey" FOREIGN KEY ("employer_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_reviews company_reviews_company_profile_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'company_reviews_company_profile_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'company_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."company_reviews"
    ADD CONSTRAINT "company_reviews_company_profile_id_fkey" FOREIGN KEY ("company_profile_id") REFERENCES "public"."company_profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_reviews company_reviews_reviewer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'company_reviews_reviewer_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'company_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."company_reviews"
    ADD CONSTRAINT "company_reviews_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: conversations conversations_participant_a_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'conversations_participant_a_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'conversations'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."conversations"
    ADD CONSTRAINT "conversations_participant_a_fkey" FOREIGN KEY ("participant_a") REFERENCES "auth"."users"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: conversations conversations_participant_b_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'conversations_participant_b_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'conversations'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."conversations"
    ADD CONSTRAINT "conversations_participant_b_fkey" FOREIGN KEY ("participant_b") REFERENCES "auth"."users"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: employer_verifications employer_verifications_employer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'employer_verifications_employer_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'employer_verifications'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."employer_verifications"
    ADD CONSTRAINT "employer_verifications_employer_id_fkey" FOREIGN KEY ("employer_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: employer_verifications employer_verifications_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'employer_verifications_reviewed_by_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'employer_verifications'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."employer_verifications"
    ADD CONSTRAINT "employer_verifications_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "public"."profiles"("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: freelance_projects fk_awarded_bid; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'fk_awarded_bid'
      AND n.nspname = 'public'
      AND c.relname = 'freelance_projects'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."freelance_projects"
    ADD CONSTRAINT "fk_awarded_bid" FOREIGN KEY ("awarded_bid_id") REFERENCES "public"."freelance_bids"("id") ON DELETE SET NULL DEFERRABLE INITIALLY DEFERRED;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: freelance_bids freelance_bids_freelancer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'freelance_bids_freelancer_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'freelance_bids'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."freelance_bids"
    ADD CONSTRAINT "freelance_bids_freelancer_id_fkey" FOREIGN KEY ("freelancer_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: freelance_bids freelance_bids_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'freelance_bids_project_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'freelance_bids'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."freelance_bids"
    ADD CONSTRAINT "freelance_bids_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."freelance_projects"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: freelance_projects freelance_projects_client_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'freelance_projects_client_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'freelance_projects'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."freelance_projects"
    ADD CONSTRAINT "freelance_projects_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: interview_bookings interview_bookings_applicant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'interview_bookings_applicant_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'interview_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."interview_bookings"
    ADD CONSTRAINT "interview_bookings_applicant_id_fkey" FOREIGN KEY ("applicant_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: interview_bookings interview_bookings_application_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'interview_bookings_application_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'interview_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."interview_bookings"
    ADD CONSTRAINT "interview_bookings_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "public"."applications"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: interview_bookings interview_bookings_slot_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'interview_bookings_slot_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'interview_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."interview_bookings"
    ADD CONSTRAINT "interview_bookings_slot_id_fkey" FOREIGN KEY ("slot_id") REFERENCES "public"."interview_slots"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: interview_slots interview_slots_employer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'interview_slots_employer_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'interview_slots'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."interview_slots"
    ADD CONSTRAINT "interview_slots_employer_id_fkey" FOREIGN KEY ("employer_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: interview_slots interview_slots_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'interview_slots_job_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'interview_slots'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."interview_slots"
    ADD CONSTRAINT "interview_slots_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: job_alerts job_alerts_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'job_alerts_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'job_alerts'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."job_alerts"
    ADD CONSTRAINT "job_alerts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: job_views job_views_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'job_views_job_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'job_views'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."job_views"
    ADD CONSTRAINT "job_views_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: job_views job_views_viewer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'job_views_viewer_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'job_views'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."job_views"
    ADD CONSTRAINT "job_views_viewer_id_fkey" FOREIGN KEY ("viewer_id") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: jobs jobs_employer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'jobs_employer_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'jobs'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."jobs"
    ADD CONSTRAINT "jobs_employer_id_fkey" FOREIGN KEY ("employer_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: live_marketplace_applications live_marketplace_applications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'live_marketplace_applications_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'live_marketplace_applications'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."live_marketplace_applications"
    ADD CONSTRAINT "live_marketplace_applications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: messages messages_conversation_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'messages_conversation_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'messages'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."messages"
    ADD CONSTRAINT "messages_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "public"."conversations"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: messages messages_sender_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'messages_sender_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'messages'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."messages"
    ADD CONSTRAINT "messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_task_submissions micro_task_submissions_task_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'micro_task_submissions_task_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'micro_task_submissions'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."micro_task_submissions"
    ADD CONSTRAINT "micro_task_submissions_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "public"."micro_tasks"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_task_submissions micro_task_submissions_worker_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'micro_task_submissions_worker_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'micro_task_submissions'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."micro_task_submissions"
    ADD CONSTRAINT "micro_task_submissions_worker_id_fkey" FOREIGN KEY ("worker_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_tasks micro_tasks_employer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'micro_tasks_employer_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'micro_tasks'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."micro_tasks"
    ADD CONSTRAINT "micro_tasks_employer_id_fkey" FOREIGN KEY ("employer_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: notifications notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'notifications_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'notifications'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: orders orders_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'orders_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'orders'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: portfolio_items portfolio_items_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'portfolio_items_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'portfolio_items'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."portfolio_items"
    ADD CONSTRAINT "portfolio_items_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: profiles profiles_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'profiles_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'profiles'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: push_subscriptions push_subscriptions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'push_subscriptions_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'push_subscriptions'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."push_subscriptions"
    ADD CONSTRAINT "push_subscriptions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_clicks referral_clicks_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'referral_clicks_job_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'referral_clicks'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."referral_clicks"
    ADD CONSTRAINT "referral_clicks_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE SET NULL;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_codes referral_codes_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'referral_codes_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'referral_codes'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."referral_codes"
    ADD CONSTRAINT "referral_codes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_conversions referral_conversions_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'referral_conversions_job_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'referral_conversions'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."referral_conversions"
    ADD CONSTRAINT "referral_conversions_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE SET NULL;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_conversions referral_conversions_referred_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'referral_conversions_referred_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'referral_conversions'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."referral_conversions"
    ADD CONSTRAINT "referral_conversions_referred_user_id_fkey" FOREIGN KEY ("referred_user_id") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_points referral_points_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'referral_points_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'referral_points'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."referral_points"
    ADD CONSTRAINT "referral_points_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: resumes resumes_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'resumes_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'resumes'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."resumes"
    ADD CONSTRAINT "resumes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_bookings rms_bookings_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_bookings_customer_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_bookings"
    ADD CONSTRAINT "rms_bookings_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_bookings rms_bookings_enquiry_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_bookings_enquiry_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_bookings"
    ADD CONSTRAINT "rms_bookings_enquiry_id_fkey" FOREIGN KEY ("enquiry_id") REFERENCES "public"."rms_enquiries"("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_bookings rms_bookings_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_bookings_provider_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_bookings"
    ADD CONSTRAINT "rms_bookings_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_bookings rms_bookings_review_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_bookings_review_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_bookings"
    ADD CONSTRAINT "rms_bookings_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "public"."rms_reviews"("id") ON DELETE SET NULL;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_bookings rms_bookings_skill_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_bookings_skill_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_bookings"
    ADD CONSTRAINT "rms_bookings_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "public"."rms_skills"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_boosts rms_boosts_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_boosts_provider_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_boosts'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_boosts"
    ADD CONSTRAINT "rms_boosts_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_boosts rms_boosts_skill_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_boosts_skill_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_boosts'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_boosts"
    ADD CONSTRAINT "rms_boosts_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "public"."rms_skills"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_enquiries rms_enquiries_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_enquiries_customer_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_enquiries'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_enquiries"
    ADD CONSTRAINT "rms_enquiries_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_enquiries rms_enquiries_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_enquiries_provider_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_enquiries'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_enquiries"
    ADD CONSTRAINT "rms_enquiries_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_enquiries rms_enquiries_skill_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_enquiries_skill_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_enquiries'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_enquiries"
    ADD CONSTRAINT "rms_enquiries_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "public"."rms_skills"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_notifications rms_notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_notifications_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_notifications'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_notifications"
    ADD CONSTRAINT "rms_notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_orders rms_orders_booking_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_orders_booking_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_orders'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_orders"
    ADD CONSTRAINT "rms_orders_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "public"."rms_bookings"("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_orders rms_orders_skill_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_orders_skill_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_orders'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_orders"
    ADD CONSTRAINT "rms_orders_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "public"."rms_skills"("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_orders rms_orders_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_orders_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_orders'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_orders"
    ADD CONSTRAINT "rms_orders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_portfolios rms_portfolios_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_portfolios_provider_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_portfolios'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_portfolios"
    ADD CONSTRAINT "rms_portfolios_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_portfolios rms_portfolios_skill_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_portfolios_skill_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_portfolios'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_portfolios"
    ADD CONSTRAINT "rms_portfolios_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "public"."rms_skills"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_reports rms_reports_reported_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_reports_reported_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_reports'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_reports"
    ADD CONSTRAINT "rms_reports_reported_id_fkey" FOREIGN KEY ("reported_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_reports rms_reports_reporter_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_reports_reporter_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_reports'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_reports"
    ADD CONSTRAINT "rms_reports_reporter_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_reports rms_reports_skill_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_reports_skill_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_reports'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_reports"
    ADD CONSTRAINT "rms_reports_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "public"."rms_skills"("id") ON DELETE SET NULL;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_reviews rms_reviews_booking_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_reviews_booking_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_reviews"
    ADD CONSTRAINT "rms_reviews_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "public"."rms_bookings"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_reviews rms_reviews_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_reviews_customer_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_reviews"
    ADD CONSTRAINT "rms_reviews_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_reviews rms_reviews_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_reviews_provider_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_reviews"
    ADD CONSTRAINT "rms_reviews_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_reviews rms_reviews_skill_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_reviews_skill_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_reviews"
    ADD CONSTRAINT "rms_reviews_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "public"."rms_skills"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_skills rms_skills_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_skills_category_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_skills'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_skills"
    ADD CONSTRAINT "rms_skills_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "public"."rms_categories"("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_skills rms_skills_provider_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'rms_skills_provider_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'rms_skills'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."rms_skills"
    ADD CONSTRAINT "rms_skills_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: saved_freelance_projects saved_freelance_projects_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'saved_freelance_projects_project_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'saved_freelance_projects'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."saved_freelance_projects"
    ADD CONSTRAINT "saved_freelance_projects_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."freelance_projects"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: saved_freelance_projects saved_freelance_projects_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'saved_freelance_projects_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'saved_freelance_projects'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."saved_freelance_projects"
    ADD CONSTRAINT "saved_freelance_projects_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: saved_jobs saved_jobs_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'saved_jobs_job_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'saved_jobs'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."saved_jobs"
    ADD CONSTRAINT "saved_jobs_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: saved_jobs saved_jobs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'saved_jobs_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'saved_jobs'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."saved_jobs"
    ADD CONSTRAINT "saved_jobs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: skill_badges skill_badges_assessment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'skill_badges_assessment_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'skill_badges'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."skill_badges"
    ADD CONSTRAINT "skill_badges_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "public"."skill_assessments"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: skill_badges skill_badges_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'skill_badges_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'skill_badges'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."skill_badges"
    ADD CONSTRAINT "skill_badges_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: skill_questions skill_questions_assessment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'skill_questions_assessment_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'skill_questions'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."skill_questions"
    ADD CONSTRAINT "skill_questions_assessment_id_fkey" FOREIGN KEY ("assessment_id") REFERENCES "public"."skill_assessments"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: subscriptions subscriptions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'subscriptions_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'subscriptions'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."subscriptions"
    ADD CONSTRAINT "subscriptions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: user_reports user_reports_reported_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'user_reports_reported_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'user_reports'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."user_reports"
    ADD CONSTRAINT "user_reports_reported_id_fkey" FOREIGN KEY ("reported_id") REFERENCES "public"."profiles"("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: user_reports user_reports_reporter_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'user_reports_reporter_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'user_reports'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."user_reports"
    ADD CONSTRAINT "user_reports_reporter_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "public"."profiles"("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: wallet_transactions wallet_transactions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'wallet_transactions_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'wallet_transactions'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."wallet_transactions"
    ADD CONSTRAINT "wallet_transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: wallets wallets_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'wallets_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'wallets'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."wallets"
    ADD CONSTRAINT "wallets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: withdrawal_requests withdrawal_requests_processed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'withdrawal_requests_processed_by_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'withdrawal_requests'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."withdrawal_requests"
    ADD CONSTRAINT "withdrawal_requests_processed_by_fkey" FOREIGN KEY ("processed_by") REFERENCES "public"."profiles"("id");
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: withdrawal_requests withdrawal_requests_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE con.conname = 'withdrawal_requests_user_id_fkey'
      AND n.nspname = 'public'
      AND c.relname = 'withdrawal_requests'
  ) THEN
    EXECUTE $pg_schema_sql$
ALTER TABLE ONLY "public"."withdrawal_requests"
    ADD CONSTRAINT "withdrawal_requests_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: app_releases Admin manage app_releases; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Admin manage app_releases'
      AND n.nspname = 'public'
      AND c.relname = 'app_releases'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Admin manage app_releases" ON "public"."app_releases" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'admin'::"public"."user_role")))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: blog_posts Admins can delete blog posts; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Admins can delete blog posts'
      AND n.nspname = 'public'
      AND c.relname = 'blog_posts'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Admins can delete blog posts" ON "public"."blog_posts" FOR DELETE USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'admin'::"public"."user_role")))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: blog_posts Admins can insert blog posts; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Admins can insert blog posts'
      AND n.nspname = 'public'
      AND c.relname = 'blog_posts'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Admins can insert blog posts" ON "public"."blog_posts" FOR INSERT WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'admin'::"public"."user_role")))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: user_reports Admins can manage all reports; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Admins can manage all reports'
      AND n.nspname = 'public'
      AND c.relname = 'user_reports'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Admins can manage all reports" ON "public"."user_reports" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'admin'::"public"."user_role")))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: blog_posts Admins can update blog posts; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Admins can update blog posts'
      AND n.nspname = 'public'
      AND c.relname = 'blog_posts'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Admins can update blog posts" ON "public"."blog_posts" FOR UPDATE USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'admin'::"public"."user_role")))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: blog_posts Admins can view all blog posts; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Admins can view all blog posts'
      AND n.nspname = 'public'
      AND c.relname = 'blog_posts'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Admins can view all blog posts" ON "public"."blog_posts" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'admin'::"public"."user_role")))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: wallet_transactions Admins can view all transactions; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Admins can view all transactions'
      AND n.nspname = 'public'
      AND c.relname = 'wallet_transactions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Admins can view all transactions" ON "public"."wallet_transactions" FOR SELECT TO "authenticated" USING ("public"."is_admin"("auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: contact_messages Anyone can insert contact messages; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Anyone can insert contact messages'
      AND n.nspname = 'public'
      AND c.relname = 'contact_messages'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Anyone can insert contact messages" ON "public"."contact_messages" FOR INSERT TO "authenticated", "anon" WITH CHECK (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: jobs Anyone can view active jobs; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Anyone can view active jobs'
      AND n.nspname = 'public'
      AND c.relname = 'jobs'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Anyone can view active jobs" ON "public"."jobs" FOR SELECT TO "authenticated", "anon" USING ((("status" = 'active'::"public"."job_status") OR ("employer_id" = "auth"."uid"())));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: profiles Anyone can view profiles; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Anyone can view profiles'
      AND n.nspname = 'public'
      AND c.relname = 'profiles'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Anyone can view profiles" ON "public"."profiles" FOR SELECT TO "authenticated", "anon" USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: applications Applicants can update own applications status to withdrawn; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Applicants can update own applications status to withdrawn'
      AND n.nspname = 'public'
      AND c.relname = 'applications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Applicants can update own applications status to withdrawn" ON "public"."applications" FOR UPDATE TO "authenticated" USING (("auth"."uid"() = "applicant_id")) WITH CHECK (("status" = 'withdrawn'::"public"."application_status"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: applications Applicants can view own applications; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Applicants can view own applications'
      AND n.nspname = 'public'
      AND c.relname = 'applications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Applicants can view own applications" ON "public"."applications" FOR SELECT TO "authenticated" USING (("auth"."uid"() = "applicant_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_profiles Employer can delete own profile; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employer can delete own profile'
      AND n.nspname = 'public'
      AND c.relname = 'company_profiles'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employer can delete own profile" ON "public"."company_profiles" FOR DELETE TO "authenticated" USING (("employer_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_profiles Employer can insert own profile; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employer can insert own profile'
      AND n.nspname = 'public'
      AND c.relname = 'company_profiles'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employer can insert own profile" ON "public"."company_profiles" FOR INSERT TO "authenticated" WITH CHECK (("employer_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: interview_slots Employer can manage own slots; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employer can manage own slots'
      AND n.nspname = 'public'
      AND c.relname = 'interview_slots'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employer can manage own slots" ON "public"."interview_slots" TO "authenticated" USING (("employer_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_profiles Employer can update own profile; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employer can update own profile'
      AND n.nspname = 'public'
      AND c.relname = 'company_profiles'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employer can update own profile" ON "public"."company_profiles" FOR UPDATE TO "authenticated" USING (("employer_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: interview_bookings Employer can view bookings for their slots; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employer can view bookings for their slots'
      AND n.nspname = 'public'
      AND c.relname = 'interview_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employer can view bookings for their slots" ON "public"."interview_bookings" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."interview_slots" "s"
  WHERE (("s"."id" = "interview_bookings"."slot_id") AND ("s"."employer_id" = "auth"."uid"())))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: jobs Employers can delete own jobs; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers can delete own jobs'
      AND n.nspname = 'public'
      AND c.relname = 'jobs'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employers can delete own jobs" ON "public"."jobs" FOR DELETE TO "authenticated" USING (("auth"."uid"() = "employer_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_tasks Employers can delete their own micro tasks; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers can delete their own micro tasks'
      AND n.nspname = 'public'
      AND c.relname = 'micro_tasks'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employers can delete their own micro tasks" ON "public"."micro_tasks" FOR DELETE USING (("auth"."uid"() = "employer_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: jobs Employers can insert own jobs; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers can insert own jobs'
      AND n.nspname = 'public'
      AND c.relname = 'jobs'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employers can insert own jobs" ON "public"."jobs" FOR INSERT TO "authenticated" WITH CHECK ((("auth"."uid"() = "employer_id") AND ("public"."get_user_role"("auth"."uid"()) = 'employer'::"public"."user_role")));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_tasks Employers can insert their own micro tasks; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers can insert their own micro tasks'
      AND n.nspname = 'public'
      AND c.relname = 'micro_tasks'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employers can insert their own micro tasks" ON "public"."micro_tasks" FOR INSERT WITH CHECK (("auth"."uid"() = "employer_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_tasks Employers can insert their own micro tasks.; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers can insert their own micro tasks.'
      AND n.nspname = 'public'
      AND c.relname = 'micro_tasks'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employers can insert their own micro tasks." ON "public"."micro_tasks" FOR INSERT WITH CHECK (("auth"."uid"() = "employer_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: applications Employers can update application status; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers can update application status'
      AND n.nspname = 'public'
      AND c.relname = 'applications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employers can update application status" ON "public"."applications" FOR UPDATE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."jobs" "j"
  WHERE (("j"."id" = "applications"."job_id") AND ("j"."employer_id" = "auth"."uid"())))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: jobs Employers can update own jobs; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers can update own jobs'
      AND n.nspname = 'public'
      AND c.relname = 'jobs'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employers can update own jobs" ON "public"."jobs" FOR UPDATE TO "authenticated" USING (("auth"."uid"() = "employer_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_task_submissions Employers can update submissions for their tasks; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers can update submissions for their tasks'
      AND n.nspname = 'public'
      AND c.relname = 'micro_task_submissions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employers can update submissions for their tasks" ON "public"."micro_task_submissions" FOR UPDATE USING (("auth"."uid"() IN ( SELECT "micro_tasks"."employer_id"
   FROM "public"."micro_tasks"
  WHERE ("micro_tasks"."id" = "micro_task_submissions"."task_id"))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_tasks Employers can update their own micro tasks; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers can update their own micro tasks'
      AND n.nspname = 'public'
      AND c.relname = 'micro_tasks'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employers can update their own micro tasks" ON "public"."micro_tasks" FOR UPDATE USING (("auth"."uid"() = "employer_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_tasks Employers can update their own micro tasks.; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers can update their own micro tasks.'
      AND n.nspname = 'public'
      AND c.relname = 'micro_tasks'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employers can update their own micro tasks." ON "public"."micro_tasks" FOR UPDATE USING (("auth"."uid"() = "employer_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: applications Employers can view applications for their jobs; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers can view applications for their jobs'
      AND n.nspname = 'public'
      AND c.relname = 'applications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employers can view applications for their jobs" ON "public"."applications" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."jobs" "j"
  WHERE (("j"."id" = "applications"."job_id") AND ("j"."employer_id" = "auth"."uid"())))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: resumes Employers can view resumes from applicants; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers can view resumes from applicants'
      AND n.nspname = 'public'
      AND c.relname = 'resumes'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employers can view resumes from applicants" ON "public"."resumes" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM ("public"."applications" "a"
     JOIN "public"."jobs" "j" ON (("j"."id" = "a"."job_id")))
  WHERE (("a"."resume_id" = "resumes"."id") AND ("j"."employer_id" = "auth"."uid"())))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_task_submissions Employers can view submissions for their tasks; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers can view submissions for their tasks'
      AND n.nspname = 'public'
      AND c.relname = 'micro_task_submissions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employers can view submissions for their tasks" ON "public"."micro_task_submissions" FOR SELECT USING (("auth"."uid"() IN ( SELECT "micro_tasks"."employer_id"
   FROM "public"."micro_tasks"
  WHERE ("micro_tasks"."id" = "micro_task_submissions"."task_id"))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_task_submissions Employers can view submissions for their tasks.; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers can view submissions for their tasks.'
      AND n.nspname = 'public'
      AND c.relname = 'micro_task_submissions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employers can view submissions for their tasks." ON "public"."micro_task_submissions" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."micro_tasks" "mt"
  WHERE (("mt"."id" = "micro_task_submissions"."task_id") AND ("mt"."employer_id" = "auth"."uid"())))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: employer_verifications Employers insert own verification; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers insert own verification'
      AND n.nspname = 'public'
      AND c.relname = 'employer_verifications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employers insert own verification" ON "public"."employer_verifications" FOR INSERT WITH CHECK (("employer_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: employer_verifications Employers update own in_progress verification; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers update own in_progress verification'
      AND n.nspname = 'public'
      AND c.relname = 'employer_verifications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employers update own in_progress verification" ON "public"."employer_verifications" FOR UPDATE USING ((("employer_id" = "auth"."uid"()) AND ("status" = 'in_progress'::"text")));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: employer_verifications Employers view own verification; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers view own verification'
      AND n.nspname = 'public'
      AND c.relname = 'employer_verifications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Employers view own verification" ON "public"."employer_verifications" FOR SELECT USING (("employer_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: applications Job seekers can insert applications; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Job seekers can insert applications'
      AND n.nspname = 'public'
      AND c.relname = 'applications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Job seekers can insert applications" ON "public"."applications" FOR INSERT TO "authenticated" WITH CHECK ((("auth"."uid"() = "applicant_id") AND ("public"."get_user_role"("auth"."uid"()) = 'job_seeker'::"public"."user_role")));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_tasks Micro tasks are viewable by everyone; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Micro tasks are viewable by everyone'
      AND n.nspname = 'public'
      AND c.relname = 'micro_tasks'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Micro tasks are viewable by everyone" ON "public"."micro_tasks" FOR SELECT USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_tasks Micro tasks are viewable by everyone.; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Micro tasks are viewable by everyone.'
      AND n.nspname = 'public'
      AND c.relname = 'micro_tasks'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Micro tasks are viewable by everyone." ON "public"."micro_tasks" FOR SELECT USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: skill_assessments Public can view assessments; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Public can view assessments'
      AND n.nspname = 'public'
      AND c.relname = 'skill_assessments'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Public can view assessments" ON "public"."skill_assessments" FOR SELECT USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: skill_badges Public can view badges; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Public can view badges'
      AND n.nspname = 'public'
      AND c.relname = 'skill_badges'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Public can view badges" ON "public"."skill_badges" FOR SELECT USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_profiles Public can view company profiles; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Public can view company profiles'
      AND n.nspname = 'public'
      AND c.relname = 'company_profiles'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Public can view company profiles" ON "public"."company_profiles" FOR SELECT USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: blog_posts Public can view published blog posts; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Public can view published blog posts'
      AND n.nspname = 'public'
      AND c.relname = 'blog_posts'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Public can view published blog posts" ON "public"."blog_posts" FOR SELECT USING ((("status" = 'published'::"text") AND (("publish_date" IS NULL) OR ("publish_date" <= "now"()))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: skill_questions Public can view questions; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Public can view questions'
      AND n.nspname = 'public'
      AND c.relname = 'skill_questions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Public can view questions" ON "public"."skill_questions" FOR SELECT USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_reviews Public can view reviews; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Public can view reviews'
      AND n.nspname = 'public'
      AND c.relname = 'company_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Public can view reviews" ON "public"."company_reviews" FOR SELECT USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: app_releases Public read app_releases limited; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Public read app_releases limited'
      AND n.nspname = 'public'
      AND c.relname = 'app_releases'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Public read app_releases limited" ON "public"."app_releases" FOR SELECT USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: POLICY "Public read app_releases limited" ON "app_releases"; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON POLICY "Public read app_releases limited" ON "public"."app_releases" IS 'Allows any visitor to read release metadata. file_path is intentionally excluded from the PostgREST schema via column-level grants below.';


--
-- Name: company_reviews Seeker can delete own review; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Seeker can delete own review'
      AND n.nspname = 'public'
      AND c.relname = 'company_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Seeker can delete own review" ON "public"."company_reviews" FOR DELETE TO "authenticated" USING (("reviewer_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_reviews Seeker can insert review; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Seeker can insert review'
      AND n.nspname = 'public'
      AND c.relname = 'company_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Seeker can insert review" ON "public"."company_reviews" FOR INSERT TO "authenticated" WITH CHECK (("reviewer_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: interview_bookings Seeker can manage own bookings; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Seeker can manage own bookings'
      AND n.nspname = 'public'
      AND c.relname = 'interview_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Seeker can manage own bookings" ON "public"."interview_bookings" TO "authenticated" USING (("applicant_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_reviews Seeker can update own review; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Seeker can update own review'
      AND n.nspname = 'public'
      AND c.relname = 'company_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Seeker can update own review" ON "public"."company_reviews" FOR UPDATE TO "authenticated" USING (("reviewer_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: interview_slots Seeker can view slots for their applications; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Seeker can view slots for their applications'
      AND n.nspname = 'public'
      AND c.relname = 'interview_slots'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Seeker can view slots for their applications" ON "public"."interview_slots" FOR SELECT TO "authenticated" USING (((EXISTS ( SELECT 1
   FROM "public"."interview_bookings" "ib"
  WHERE (("ib"."slot_id" = "interview_slots"."id") AND ("ib"."applicant_id" = "auth"."uid"())))) OR ("employer_id" = "auth"."uid"())));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: notifications Service inserts notifications; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Service inserts notifications'
      AND n.nspname = 'public'
      AND c.relname = 'notifications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Service inserts notifications" ON "public"."notifications" FOR INSERT WITH CHECK (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: contact_messages Service role can read contact messages; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Service role can read contact messages'
      AND n.nspname = 'public'
      AND c.relname = 'contact_messages'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Service role can read contact messages" ON "public"."contact_messages" FOR SELECT USING (("auth"."role"() = 'service_role'::"text"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: profiles Service role full access profiles; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Service role full access profiles'
      AND n.nspname = 'public'
      AND c.relname = 'profiles'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Service role full access profiles" ON "public"."profiles" USING (("auth"."role"() = 'service_role'::"text")) WITH CHECK (("auth"."role"() = 'service_role'::"text"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: employer_verifications Service role manages all verifications; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Service role manages all verifications'
      AND n.nspname = 'public'
      AND c.relname = 'employer_verifications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Service role manages all verifications" ON "public"."employer_verifications" USING (("auth"."role"() = 'service_role'::"text"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: skill_badges User can earn badge; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'User can earn badge'
      AND n.nspname = 'public'
      AND c.relname = 'skill_badges'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "User can earn badge" ON "public"."skill_badges" FOR INSERT TO "authenticated" WITH CHECK (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_points User can insert own points; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'User can insert own points'
      AND n.nspname = 'public'
      AND c.relname = 'referral_points'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "User can insert own points" ON "public"."referral_points" FOR INSERT TO "authenticated" WITH CHECK (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: job_alerts User can manage own alerts; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'User can manage own alerts'
      AND n.nspname = 'public'
      AND c.relname = 'job_alerts'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "User can manage own alerts" ON "public"."job_alerts" TO "authenticated" USING (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: skill_badges User can update own badge; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'User can update own badge'
      AND n.nspname = 'public'
      AND c.relname = 'skill_badges'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "User can update own badge" ON "public"."skill_badges" FOR UPDATE TO "authenticated" USING (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_points User can view own points; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'User can view own points'
      AND n.nspname = 'public'
      AND c.relname = 'referral_points'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "User can view own points" ON "public"."referral_points" FOR SELECT TO "authenticated" USING (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: resumes Users can delete own resumes; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can delete own resumes'
      AND n.nspname = 'public'
      AND c.relname = 'resumes'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users can delete own resumes" ON "public"."resumes" FOR DELETE TO "authenticated" USING (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: saved_freelance_projects Users can delete their own saved projects; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can delete their own saved projects'
      AND n.nspname = 'public'
      AND c.relname = 'saved_freelance_projects'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users can delete their own saved projects" ON "public"."saved_freelance_projects" FOR DELETE TO "authenticated" USING (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: chat_messages Users can insert own chat messages; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can insert own chat messages'
      AND n.nspname = 'public'
      AND c.relname = 'chat_messages'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users can insert own chat messages" ON "public"."chat_messages" FOR INSERT TO "authenticated" WITH CHECK (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: profiles Users can insert own profile; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can insert own profile'
      AND n.nspname = 'public'
      AND c.relname = 'profiles'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users can insert own profile" ON "public"."profiles" FOR INSERT WITH CHECK (("auth"."uid"() = "id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: resumes Users can insert own resumes; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can insert own resumes'
      AND n.nspname = 'public'
      AND c.relname = 'resumes'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users can insert own resumes" ON "public"."resumes" FOR INSERT TO "authenticated" WITH CHECK (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: wallets Users can insert own wallet; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can insert own wallet'
      AND n.nspname = 'public'
      AND c.relname = 'wallets'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users can insert own wallet" ON "public"."wallets" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: withdrawal_requests Users can insert own withdrawal requests; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can insert own withdrawal requests'
      AND n.nspname = 'public'
      AND c.relname = 'withdrawal_requests'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users can insert own withdrawal requests" ON "public"."withdrawal_requests" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: saved_freelance_projects Users can insert their own saved projects; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can insert their own saved projects'
      AND n.nspname = 'public'
      AND c.relname = 'saved_freelance_projects'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users can insert their own saved projects" ON "public"."saved_freelance_projects" FOR INSERT TO "authenticated" WITH CHECK (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: user_reports Users can report others; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can report others'
      AND n.nspname = 'public'
      AND c.relname = 'user_reports'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users can report others" ON "public"."user_reports" FOR INSERT WITH CHECK (("auth"."uid"() = "reporter_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: saved_freelance_projects Users can select their own saved projects; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can select their own saved projects'
      AND n.nspname = 'public'
      AND c.relname = 'saved_freelance_projects'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users can select their own saved projects" ON "public"."saved_freelance_projects" FOR SELECT TO "authenticated" USING (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: profiles Users can update own profile; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can update own profile'
      AND n.nspname = 'public'
      AND c.relname = 'profiles'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users can update own profile" ON "public"."profiles" FOR UPDATE TO "authenticated" USING (("auth"."uid"() = "id")) WITH CHECK ((NOT ("role" IS DISTINCT FROM "public"."get_user_role"("auth"."uid"()))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: resumes Users can update own resumes; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can update own resumes'
      AND n.nspname = 'public'
      AND c.relname = 'resumes'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users can update own resumes" ON "public"."resumes" FOR UPDATE TO "authenticated" USING (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: chat_messages Users can view own chat messages; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can view own chat messages'
      AND n.nspname = 'public'
      AND c.relname = 'chat_messages'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users can view own chat messages" ON "public"."chat_messages" FOR SELECT TO "authenticated" USING (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: resumes Users can view own resumes; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can view own resumes'
      AND n.nspname = 'public'
      AND c.relname = 'resumes'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users can view own resumes" ON "public"."resumes" FOR SELECT TO "authenticated" USING (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: wallet_transactions Users can view own transactions; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can view own transactions'
      AND n.nspname = 'public'
      AND c.relname = 'wallet_transactions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users can view own transactions" ON "public"."wallet_transactions" FOR SELECT TO "authenticated" USING (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: wallets Users can view own wallet; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can view own wallet'
      AND n.nspname = 'public'
      AND c.relname = 'wallets'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users can view own wallet" ON "public"."wallets" FOR SELECT USING (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: withdrawal_requests Users can view own withdrawal requests; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can view own withdrawal requests'
      AND n.nspname = 'public'
      AND c.relname = 'withdrawal_requests'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users can view own withdrawal requests" ON "public"."withdrawal_requests" FOR SELECT USING (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: user_reports Users can view their own reports; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can view their own reports'
      AND n.nspname = 'public'
      AND c.relname = 'user_reports'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users can view their own reports" ON "public"."user_reports" FOR SELECT USING (("auth"."uid"() = "reporter_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: ai_match_cache Users delete own cache; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users delete own cache'
      AND n.nspname = 'public'
      AND c.relname = 'ai_match_cache'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users delete own cache" ON "public"."ai_match_cache" FOR DELETE USING (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: ai_match_cache Users insert own cache; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users insert own cache'
      AND n.nspname = 'public'
      AND c.relname = 'ai_match_cache'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users insert own cache" ON "public"."ai_match_cache" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: ai_match_cache Users read own cache; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users read own cache'
      AND n.nspname = 'public'
      AND c.relname = 'ai_match_cache'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users read own cache" ON "public"."ai_match_cache" FOR SELECT USING (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: notifications Users see own notifications; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users see own notifications'
      AND n.nspname = 'public'
      AND c.relname = 'notifications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users see own notifications" ON "public"."notifications" FOR SELECT USING (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: ai_match_cache Users update own cache; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users update own cache'
      AND n.nspname = 'public'
      AND c.relname = 'ai_match_cache'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users update own cache" ON "public"."ai_match_cache" FOR UPDATE USING (("auth"."uid"() = "user_id")) WITH CHECK (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: notifications Users update own notifications; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users update own notifications'
      AND n.nspname = 'public'
      AND c.relname = 'notifications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Users update own notifications" ON "public"."notifications" FOR UPDATE USING (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_task_submissions Workers can create submissions; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Workers can create submissions'
      AND n.nspname = 'public'
      AND c.relname = 'micro_task_submissions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Workers can create submissions" ON "public"."micro_task_submissions" FOR INSERT WITH CHECK (("auth"."uid"() = "worker_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_task_submissions Workers can insert submissions.; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Workers can insert submissions.'
      AND n.nspname = 'public'
      AND c.relname = 'micro_task_submissions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Workers can insert submissions." ON "public"."micro_task_submissions" FOR INSERT WITH CHECK (("auth"."uid"() = "worker_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_task_submissions Workers can update their own pending/revision submissions; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Workers can update their own pending/revision submissions'
      AND n.nspname = 'public'
      AND c.relname = 'micro_task_submissions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Workers can update their own pending/revision submissions" ON "public"."micro_task_submissions" FOR UPDATE USING ((("auth"."uid"() = "worker_id") AND ("status" = ANY (ARRAY['pending'::"text", 'revision_requested'::"text", 'rejected'::"text"]))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_task_submissions Workers can view their own submissions; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Workers can view their own submissions'
      AND n.nspname = 'public'
      AND c.relname = 'micro_task_submissions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Workers can view their own submissions" ON "public"."micro_task_submissions" FOR SELECT USING (("auth"."uid"() = "worker_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: micro_task_submissions Workers can view their own submissions.; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Workers can view their own submissions.'
      AND n.nspname = 'public'
      AND c.relname = 'micro_task_submissions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "Workers can view their own submissions." ON "public"."micro_task_submissions" FOR SELECT USING (("auth"."uid"() = "worker_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_boosts admin_all_boosts; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'admin_all_boosts'
      AND n.nspname = 'public'
      AND c.relname = 'rms_boosts'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "admin_all_boosts" ON "public"."rms_boosts" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'admin'::"public"."user_role")))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: messages admin_insert_system_messages; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'admin_insert_system_messages'
      AND n.nspname = 'public'
      AND c.relname = 'messages'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "admin_insert_system_messages" ON "public"."messages" FOR INSERT TO "authenticated" WITH CHECK ((("sender_id" = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'::"uuid") AND (EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'admin'::"public"."user_role"))))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: live_marketplace_applications admin_select_all_applications; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'admin_select_all_applications'
      AND n.nspname = 'public'
      AND c.relname = 'live_marketplace_applications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "admin_select_all_applications" ON "public"."live_marketplace_applications" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'admin'::"public"."user_role")))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: conversations admin_select_all_conversations; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'admin_select_all_conversations'
      AND n.nspname = 'public'
      AND c.relname = 'conversations'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "admin_select_all_conversations" ON "public"."conversations" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'admin'::"public"."user_role")))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: live_marketplace_applications admin_update_all_applications; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'admin_update_all_applications'
      AND n.nspname = 'public'
      AND c.relname = 'live_marketplace_applications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "admin_update_all_applications" ON "public"."live_marketplace_applications" FOR UPDATE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'admin'::"public"."user_role"))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'admin'::"public"."user_role")))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: conversations admin_update_conversations; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'admin_update_conversations'
      AND n.nspname = 'public'
      AND c.relname = 'conversations'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "admin_update_conversations" ON "public"."conversations" FOR UPDATE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'admin'::"public"."user_role")))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: ai_match_cache; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."ai_match_cache" ENABLE ROW LEVEL SECURITY;

--
-- Name: live_marketplace_applications anon_no_access_applications; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'anon_no_access_applications'
      AND n.nspname = 'public'
      AND c.relname = 'live_marketplace_applications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "anon_no_access_applications" ON "public"."live_marketplace_applications" FOR SELECT TO "anon" USING (false);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: job_alerts anon_no_alerts; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'anon_no_alerts'
      AND n.nspname = 'public'
      AND c.relname = 'job_alerts'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "anon_no_alerts" ON "public"."job_alerts" TO "anon" USING (false);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: interview_bookings anon_no_bookings; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'anon_no_bookings'
      AND n.nspname = 'public'
      AND c.relname = 'interview_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "anon_no_bookings" ON "public"."interview_bookings" TO "anon" USING (false);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: interview_slots anon_no_slots; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'anon_no_slots'
      AND n.nspname = 'public'
      AND c.relname = 'interview_slots'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "anon_no_slots" ON "public"."interview_slots" TO "anon" USING (false);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: site_reviews anyone can read site reviews; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'anyone can read site reviews'
      AND n.nspname = 'public'
      AND c.relname = 'site_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "anyone can read site reviews" ON "public"."site_reviews" FOR SELECT USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: email_job_alerts anyone_can_subscribe; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'anyone_can_subscribe'
      AND n.nspname = 'public'
      AND c.relname = 'email_job_alerts'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "anyone_can_subscribe" ON "public"."email_job_alerts" FOR INSERT WITH CHECK (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_clicks anyone_insert_click; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'anyone_insert_click'
      AND n.nspname = 'public'
      AND c.relname = 'referral_clicks'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "anyone_insert_click" ON "public"."referral_clicks" FOR INSERT WITH CHECK (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_conversions anyone_insert_conversion; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'anyone_insert_conversion'
      AND n.nspname = 'public'
      AND c.relname = 'referral_conversions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "anyone_insert_conversion" ON "public"."referral_conversions" FOR INSERT WITH CHECK (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: app_releases; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."app_releases" ENABLE ROW LEVEL SECURITY;

--
-- Name: app_settings; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."app_settings" ENABLE ROW LEVEL SECURITY;

--
-- Name: applications; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."applications" ENABLE ROW LEVEL SECURITY;

--
-- Name: conversations authenticated users can start conversations; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'authenticated users can start conversations'
      AND n.nspname = 'public'
      AND c.relname = 'conversations'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "authenticated users can start conversations" ON "public"."conversations" FOR INSERT WITH CHECK (((("auth"."uid"() = "participant_a") OR ("auth"."uid"() = "participant_b")) AND ("participant_a" < "participant_b")));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: blog_posts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."blog_posts" ENABLE ROW LEVEL SECURITY;

--
-- Name: chat_messages; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."chat_messages" ENABLE ROW LEVEL SECURITY;

--
-- Name: company_follows; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."company_follows" ENABLE ROW LEVEL SECURITY;

--
-- Name: company_profiles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."company_profiles" ENABLE ROW LEVEL SECURITY;

--
-- Name: company_reviews; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."company_reviews" ENABLE ROW LEVEL SECURITY;

--
-- Name: contact_messages; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."contact_messages" ENABLE ROW LEVEL SECURITY;

--
-- Name: conversations; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."conversations" ENABLE ROW LEVEL SECURITY;

--
-- Name: email_job_alerts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."email_job_alerts" ENABLE ROW LEVEL SECURITY;

--
-- Name: interview_slots employer_manage_own_slots; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'employer_manage_own_slots'
      AND n.nspname = 'public'
      AND c.relname = 'interview_slots'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "employer_manage_own_slots" ON "public"."interview_slots" USING (("employer_id" = "auth"."uid"())) WITH CHECK (("employer_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_follows employer_see_followers; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'employer_see_followers'
      AND n.nspname = 'public'
      AND c.relname = 'company_follows'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "employer_see_followers" ON "public"."company_follows" FOR SELECT TO "authenticated" USING (("employer_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: employer_verifications; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."employer_verifications" ENABLE ROW LEVEL SECURITY;

--
-- Name: interview_bookings employer_view_bookings; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'employer_view_bookings'
      AND n.nspname = 'public'
      AND c.relname = 'interview_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "employer_view_bookings" ON "public"."interview_bookings" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."interview_slots"
  WHERE (("interview_slots"."id" = "interview_bookings"."slot_id") AND ("interview_slots"."employer_id" = "auth"."uid"())))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: freelance_bids fb_delete_own; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'fb_delete_own'
      AND n.nspname = 'public'
      AND c.relname = 'freelance_bids'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "fb_delete_own" ON "public"."freelance_bids" FOR DELETE TO "authenticated" USING ((("freelancer_id" = "auth"."uid"()) AND ("status" = 'pending'::"text")));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: freelance_bids fb_insert_own; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'fb_insert_own'
      AND n.nspname = 'public'
      AND c.relname = 'freelance_bids'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "fb_insert_own" ON "public"."freelance_bids" FOR INSERT TO "authenticated" WITH CHECK (("freelancer_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: freelance_bids fb_select_public; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'fb_select_public'
      AND n.nspname = 'public'
      AND c.relname = 'freelance_bids'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "fb_select_public" ON "public"."freelance_bids" FOR SELECT USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: freelance_bids fb_update_owner; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'fb_update_owner'
      AND n.nspname = 'public'
      AND c.relname = 'freelance_bids'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "fb_update_owner" ON "public"."freelance_bids" FOR UPDATE TO "authenticated" USING (("project_id" IN ( SELECT "freelance_projects"."id"
   FROM "public"."freelance_projects"
  WHERE ("freelance_projects"."client_id" = "auth"."uid"()))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_follows followers_delete_own; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'followers_delete_own'
      AND n.nspname = 'public'
      AND c.relname = 'company_follows'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "followers_delete_own" ON "public"."company_follows" FOR DELETE TO "authenticated" USING (("follower_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_follows followers_insert_own; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'followers_insert_own'
      AND n.nspname = 'public'
      AND c.relname = 'company_follows'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "followers_insert_own" ON "public"."company_follows" FOR INSERT TO "authenticated" WITH CHECK (("follower_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: company_follows followers_select_own; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'followers_select_own'
      AND n.nspname = 'public'
      AND c.relname = 'company_follows'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "followers_select_own" ON "public"."company_follows" FOR SELECT TO "authenticated" USING (("follower_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: freelance_projects fp_delete_own; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'fp_delete_own'
      AND n.nspname = 'public'
      AND c.relname = 'freelance_projects'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "fp_delete_own" ON "public"."freelance_projects" FOR DELETE TO "authenticated" USING (("client_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: freelance_projects fp_insert_auth; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'fp_insert_auth'
      AND n.nspname = 'public'
      AND c.relname = 'freelance_projects'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "fp_insert_auth" ON "public"."freelance_projects" FOR INSERT TO "authenticated" WITH CHECK (("client_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: freelance_projects fp_select_public; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'fp_select_public'
      AND n.nspname = 'public'
      AND c.relname = 'freelance_projects'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "fp_select_public" ON "public"."freelance_projects" FOR SELECT USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: freelance_projects fp_update_own; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'fp_update_own'
      AND n.nspname = 'public'
      AND c.relname = 'freelance_projects'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "fp_update_own" ON "public"."freelance_projects" FOR UPDATE TO "authenticated" USING (("client_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: freelance_bids; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."freelance_bids" ENABLE ROW LEVEL SECURITY;

--
-- Name: freelance_projects; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."freelance_projects" ENABLE ROW LEVEL SECURITY;

--
-- Name: interview_bookings; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."interview_bookings" ENABLE ROW LEVEL SECURITY;

--
-- Name: interview_slots; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."interview_slots" ENABLE ROW LEVEL SECURITY;

--
-- Name: job_alerts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."job_alerts" ENABLE ROW LEVEL SECURITY;

--
-- Name: job_views; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."job_views" ENABLE ROW LEVEL SECURITY;

--
-- Name: job_views job_views_employer_read; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'job_views_employer_read'
      AND n.nspname = 'public'
      AND c.relname = 'job_views'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "job_views_employer_read" ON "public"."job_views" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."jobs"
  WHERE (("jobs"."id" = "job_views"."job_id") AND ("jobs"."employer_id" = "auth"."uid"())))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: job_views job_views_insert; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'job_views_insert'
      AND n.nspname = 'public'
      AND c.relname = 'job_views'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "job_views_insert" ON "public"."job_views" FOR INSERT WITH CHECK (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: jobs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."jobs" ENABLE ROW LEVEL SECURITY;

--
-- Name: live_marketplace_applications; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."live_marketplace_applications" ENABLE ROW LEVEL SECURITY;

--
-- Name: messages; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."messages" ENABLE ROW LEVEL SECURITY;

--
-- Name: micro_task_submissions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."micro_task_submissions" ENABLE ROW LEVEL SECURITY;

--
-- Name: micro_tasks; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."micro_tasks" ENABLE ROW LEVEL SECURITY;

--
-- Name: msg91_webhook_events; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."msg91_webhook_events" ENABLE ROW LEVEL SECURITY;

--
-- Name: email_job_alerts no_public_select; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'no_public_select'
      AND n.nspname = 'public'
      AND c.relname = 'email_job_alerts'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "no_public_select" ON "public"."email_job_alerts" FOR SELECT USING (false);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: notifications; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."notifications" ENABLE ROW LEVEL SECURITY;

--
-- Name: orders; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."orders" ENABLE ROW LEVEL SECURITY;

--
-- Name: orders orders_owner_select; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'orders_owner_select'
      AND n.nspname = 'public'
      AND c.relname = 'orders'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "orders_owner_select" ON "public"."orders" FOR SELECT USING (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: orders orders_service_all; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'orders_service_all'
      AND n.nspname = 'public'
      AND c.relname = 'orders'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "orders_service_all" ON "public"."orders" USING ((("auth"."jwt"() ->> 'role'::"text") = 'service_role'::"text"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_codes owner_manage; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'owner_manage'
      AND n.nspname = 'public'
      AND c.relname = 'referral_codes'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "owner_manage" ON "public"."referral_codes" USING (("user_id" = "auth"."uid"())) WITH CHECK (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_clicks owner_read_clicks; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'owner_read_clicks'
      AND n.nspname = 'public'
      AND c.relname = 'referral_clicks'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "owner_read_clicks" ON "public"."referral_clicks" FOR SELECT USING (("referral_code" IN ( SELECT "referral_codes"."code"
   FROM "public"."referral_codes"
  WHERE ("referral_codes"."user_id" = "auth"."uid"()))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_conversions owner_read_conversions; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'owner_read_conversions'
      AND n.nspname = 'public'
      AND c.relname = 'referral_conversions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "owner_read_conversions" ON "public"."referral_conversions" FOR SELECT USING (("referral_code" IN ( SELECT "referral_codes"."code"
   FROM "public"."referral_codes"
  WHERE ("referral_codes"."user_id" = "auth"."uid"()))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: messages participants can delete their own messages; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'participants can delete their own messages'
      AND n.nspname = 'public'
      AND c.relname = 'messages'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "participants can delete their own messages" ON "public"."messages" FOR DELETE USING (("sender_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: messages participants can send messages; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'participants can send messages'
      AND n.nspname = 'public'
      AND c.relname = 'messages'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "participants can send messages" ON "public"."messages" FOR INSERT WITH CHECK ((("sender_id" = "auth"."uid"()) AND "public"."is_conversation_participant"("conversation_id")));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: conversations participants can update last_message_at; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'participants can update last_message_at'
      AND n.nspname = 'public'
      AND c.relname = 'conversations'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "participants can update last_message_at" ON "public"."conversations" FOR UPDATE USING ((("auth"."uid"() = "participant_a") OR ("auth"."uid"() = "participant_b")));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: messages participants can view messages; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'participants can view messages'
      AND n.nspname = 'public'
      AND c.relname = 'messages'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "participants can view messages" ON "public"."messages" FOR SELECT USING ("public"."is_conversation_participant"("conversation_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: conversations participants can view their conversations; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'participants can view their conversations'
      AND n.nspname = 'public'
      AND c.relname = 'conversations'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "participants can view their conversations" ON "public"."conversations" FOR SELECT USING ((("auth"."uid"() = "participant_a") OR ("auth"."uid"() = "participant_b")));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: portfolio_items; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."portfolio_items" ENABLE ROW LEVEL SECURITY;

--
-- Name: portfolio_items portfolio_items_owner_delete; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'portfolio_items_owner_delete'
      AND n.nspname = 'public'
      AND c.relname = 'portfolio_items'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "portfolio_items_owner_delete" ON "public"."portfolio_items" FOR DELETE USING (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: portfolio_items portfolio_items_owner_insert; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'portfolio_items_owner_insert'
      AND n.nspname = 'public'
      AND c.relname = 'portfolio_items'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "portfolio_items_owner_insert" ON "public"."portfolio_items" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: portfolio_items portfolio_items_owner_update; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'portfolio_items_owner_update'
      AND n.nspname = 'public'
      AND c.relname = 'portfolio_items'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "portfolio_items_owner_update" ON "public"."portfolio_items" FOR UPDATE USING (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: portfolio_items portfolio_items_public_read; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'portfolio_items_public_read'
      AND n.nspname = 'public'
      AND c.relname = 'portfolio_items'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "portfolio_items_public_read" ON "public"."portfolio_items" FOR SELECT USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: profiles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;

--
-- Name: rms_boosts providers_insert_boost; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'providers_insert_boost'
      AND n.nspname = 'public'
      AND c.relname = 'rms_boosts'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "providers_insert_boost" ON "public"."rms_boosts" FOR INSERT WITH CHECK (("provider_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_boosts providers_read_own_boosts; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'providers_read_own_boosts'
      AND n.nspname = 'public'
      AND c.relname = 'rms_boosts'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "providers_read_own_boosts" ON "public"."rms_boosts" FOR SELECT USING (("provider_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: push_subscriptions push_sub_owner_select; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'push_sub_owner_select'
      AND n.nspname = 'public'
      AND c.relname = 'push_subscriptions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "push_sub_owner_select" ON "public"."push_subscriptions" FOR SELECT USING (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: push_subscriptions push_sub_public_delete; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'push_sub_public_delete'
      AND n.nspname = 'public'
      AND c.relname = 'push_subscriptions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "push_sub_public_delete" ON "public"."push_subscriptions" FOR DELETE USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: push_subscriptions push_sub_public_insert; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'push_sub_public_insert'
      AND n.nspname = 'public'
      AND c.relname = 'push_subscriptions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "push_sub_public_insert" ON "public"."push_subscriptions" FOR INSERT WITH CHECK (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: push_subscriptions push_sub_public_update; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'push_sub_public_update'
      AND n.nspname = 'public'
      AND c.relname = 'push_subscriptions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "push_sub_public_update" ON "public"."push_subscriptions" FOR UPDATE USING ((("auth"."uid"() = "user_id") OR ("user_id" IS NULL))) WITH CHECK ((("auth"."uid"() = "user_id") OR ("user_id" IS NULL)));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: push_subscriptions push_sub_service_all; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'push_sub_service_all'
      AND n.nspname = 'public'
      AND c.relname = 'push_subscriptions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "push_sub_service_all" ON "public"."push_subscriptions" USING ((("auth"."jwt"() ->> 'role'::"text") = 'service_role'::"text")) WITH CHECK ((("auth"."jwt"() ->> 'role'::"text") = 'service_role'::"text"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: push_subscriptions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."push_subscriptions" ENABLE ROW LEVEL SECURITY;

--
-- Name: rate_limit_buckets; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."rate_limit_buckets" ENABLE ROW LEVEL SECURITY;

--
-- Name: referral_clicks; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."referral_clicks" ENABLE ROW LEVEL SECURITY;

--
-- Name: referral_codes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."referral_codes" ENABLE ROW LEVEL SECURITY;

--
-- Name: referral_conversions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."referral_conversions" ENABLE ROW LEVEL SECURITY;

--
-- Name: referral_points; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."referral_points" ENABLE ROW LEVEL SECURITY;

--
-- Name: resumes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."resumes" ENABLE ROW LEVEL SECURITY;

--
-- Name: rms_bookings rms_book_delete; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_book_delete'
      AND n.nspname = 'public'
      AND c.relname = 'rms_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_book_delete" ON "public"."rms_bookings" FOR DELETE USING ("public"."is_admin"());
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_bookings rms_book_insert; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_book_insert'
      AND n.nspname = 'public'
      AND c.relname = 'rms_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_book_insert" ON "public"."rms_bookings" FOR INSERT WITH CHECK (("customer_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_bookings rms_book_read; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_book_read'
      AND n.nspname = 'public'
      AND c.relname = 'rms_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_book_read" ON "public"."rms_bookings" FOR SELECT USING ((("customer_id" = "auth"."uid"()) OR ("provider_id" = "auth"."uid"()) OR "public"."is_admin"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_bookings rms_book_update; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_book_update'
      AND n.nspname = 'public'
      AND c.relname = 'rms_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_book_update" ON "public"."rms_bookings" FOR UPDATE USING ((("customer_id" = "auth"."uid"()) OR ("provider_id" = "auth"."uid"()) OR "public"."is_admin"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_bookings; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."rms_bookings" ENABLE ROW LEVEL SECURITY;

--
-- Name: rms_boosts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."rms_boosts" ENABLE ROW LEVEL SECURITY;

--
-- Name: rms_categories rms_cat_delete; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_cat_delete'
      AND n.nspname = 'public'
      AND c.relname = 'rms_categories'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_cat_delete" ON "public"."rms_categories" FOR DELETE USING ("public"."is_admin"());
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_categories rms_cat_insert; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_cat_insert'
      AND n.nspname = 'public'
      AND c.relname = 'rms_categories'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_cat_insert" ON "public"."rms_categories" FOR INSERT WITH CHECK ("public"."is_admin"());
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_categories rms_cat_read; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_cat_read'
      AND n.nspname = 'public'
      AND c.relname = 'rms_categories'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_cat_read" ON "public"."rms_categories" FOR SELECT USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_categories rms_cat_update; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_cat_update'
      AND n.nspname = 'public'
      AND c.relname = 'rms_categories'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_cat_update" ON "public"."rms_categories" FOR UPDATE USING ("public"."is_admin"());
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_categories; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."rms_categories" ENABLE ROW LEVEL SECURITY;

--
-- Name: rms_enquiries rms_enq_delete; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_enq_delete'
      AND n.nspname = 'public'
      AND c.relname = 'rms_enquiries'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_enq_delete" ON "public"."rms_enquiries" FOR DELETE USING ("public"."is_admin"());
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_enquiries rms_enq_insert; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_enq_insert'
      AND n.nspname = 'public'
      AND c.relname = 'rms_enquiries'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_enq_insert" ON "public"."rms_enquiries" FOR INSERT WITH CHECK (("customer_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_enquiries rms_enq_read; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_enq_read'
      AND n.nspname = 'public'
      AND c.relname = 'rms_enquiries'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_enq_read" ON "public"."rms_enquiries" FOR SELECT USING ((("customer_id" = "auth"."uid"()) OR ("provider_id" = "auth"."uid"()) OR "public"."is_admin"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_enquiries rms_enq_update; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_enq_update'
      AND n.nspname = 'public'
      AND c.relname = 'rms_enquiries'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_enq_update" ON "public"."rms_enquiries" FOR UPDATE USING ((("customer_id" = "auth"."uid"()) OR ("provider_id" = "auth"."uid"()) OR "public"."is_admin"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_enquiries; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."rms_enquiries" ENABLE ROW LEVEL SECURITY;

--
-- Name: rms_notifications rms_notif_delete; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_notif_delete'
      AND n.nspname = 'public'
      AND c.relname = 'rms_notifications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_notif_delete" ON "public"."rms_notifications" FOR DELETE USING ((("user_id" = "auth"."uid"()) OR "public"."is_admin"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_notifications rms_notif_insert; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_notif_insert'
      AND n.nspname = 'public'
      AND c.relname = 'rms_notifications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_notif_insert" ON "public"."rms_notifications" FOR INSERT WITH CHECK (("public"."is_admin"() OR ("user_id" = "auth"."uid"())));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_notifications rms_notif_read; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_notif_read'
      AND n.nspname = 'public'
      AND c.relname = 'rms_notifications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_notif_read" ON "public"."rms_notifications" FOR SELECT USING ((("user_id" = "auth"."uid"()) OR "public"."is_admin"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_notifications rms_notif_update; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_notif_update'
      AND n.nspname = 'public'
      AND c.relname = 'rms_notifications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_notif_update" ON "public"."rms_notifications" FOR UPDATE USING (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_notifications; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."rms_notifications" ENABLE ROW LEVEL SECURITY;

--
-- Name: rms_orders; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."rms_orders" ENABLE ROW LEVEL SECURITY;

--
-- Name: rms_orders rms_orders_select_own; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_orders_select_own'
      AND n.nspname = 'public'
      AND c.relname = 'rms_orders'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_orders_select_own" ON "public"."rms_orders" FOR SELECT USING (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_orders rms_orders_service_role_all; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_orders_service_role_all'
      AND n.nspname = 'public'
      AND c.relname = 'rms_orders'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_orders_service_role_all" ON "public"."rms_orders" USING ((("auth"."jwt"() ->> 'role'::"text") = 'service_role'::"text"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_portfolios rms_portfolio_delete; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_portfolio_delete'
      AND n.nspname = 'public'
      AND c.relname = 'rms_portfolios'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_portfolio_delete" ON "public"."rms_portfolios" FOR DELETE USING ((("provider_id" = "auth"."uid"()) OR "public"."is_admin"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_portfolios rms_portfolio_insert; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_portfolio_insert'
      AND n.nspname = 'public'
      AND c.relname = 'rms_portfolios'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_portfolio_insert" ON "public"."rms_portfolios" FOR INSERT WITH CHECK (("provider_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_portfolios rms_portfolio_read; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_portfolio_read'
      AND n.nspname = 'public'
      AND c.relname = 'rms_portfolios'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_portfolio_read" ON "public"."rms_portfolios" FOR SELECT USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_portfolios rms_portfolio_update; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_portfolio_update'
      AND n.nspname = 'public'
      AND c.relname = 'rms_portfolios'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_portfolio_update" ON "public"."rms_portfolios" FOR UPDATE USING (("provider_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_portfolios; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."rms_portfolios" ENABLE ROW LEVEL SECURITY;

--
-- Name: rms_reports rms_rep_delete; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_rep_delete'
      AND n.nspname = 'public'
      AND c.relname = 'rms_reports'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_rep_delete" ON "public"."rms_reports" FOR DELETE USING ("public"."is_admin"());
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_reports rms_rep_insert; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_rep_insert'
      AND n.nspname = 'public'
      AND c.relname = 'rms_reports'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_rep_insert" ON "public"."rms_reports" FOR INSERT WITH CHECK (("reporter_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_reports rms_rep_read; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_rep_read'
      AND n.nspname = 'public'
      AND c.relname = 'rms_reports'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_rep_read" ON "public"."rms_reports" FOR SELECT USING ((("reporter_id" = "auth"."uid"()) OR "public"."is_admin"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_reports rms_rep_update; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_rep_update'
      AND n.nspname = 'public'
      AND c.relname = 'rms_reports'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_rep_update" ON "public"."rms_reports" FOR UPDATE USING ("public"."is_admin"());
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_reports; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."rms_reports" ENABLE ROW LEVEL SECURITY;

--
-- Name: rms_reviews rms_rev_delete; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_rev_delete'
      AND n.nspname = 'public'
      AND c.relname = 'rms_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_rev_delete" ON "public"."rms_reviews" FOR DELETE USING ((("customer_id" = "auth"."uid"()) OR "public"."is_admin"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_reviews rms_rev_insert; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_rev_insert'
      AND n.nspname = 'public'
      AND c.relname = 'rms_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_rev_insert" ON "public"."rms_reviews" FOR INSERT WITH CHECK ((("customer_id" = "auth"."uid"()) AND "public"."can_review_skill"("skill_id", "booking_id")));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_reviews rms_rev_read; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_rev_read'
      AND n.nspname = 'public'
      AND c.relname = 'rms_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_rev_read" ON "public"."rms_reviews" FOR SELECT USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_reviews rms_rev_update; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_rev_update'
      AND n.nspname = 'public'
      AND c.relname = 'rms_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_rev_update" ON "public"."rms_reviews" FOR UPDATE USING (("customer_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_reviews; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."rms_reviews" ENABLE ROW LEVEL SECURITY;

--
-- Name: rms_skills; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."rms_skills" ENABLE ROW LEVEL SECURITY;

--
-- Name: rms_skills rms_skills_delete_own; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_skills_delete_own'
      AND n.nspname = 'public'
      AND c.relname = 'rms_skills'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_skills_delete_own" ON "public"."rms_skills" FOR DELETE USING ((("provider_id" = "auth"."uid"()) OR "public"."is_admin"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_skills rms_skills_insert; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_skills_insert'
      AND n.nspname = 'public'
      AND c.relname = 'rms_skills'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_skills_insert" ON "public"."rms_skills" FOR INSERT WITH CHECK (("provider_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_skills rms_skills_read_public; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_skills_read_public'
      AND n.nspname = 'public'
      AND c.relname = 'rms_skills'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_skills_read_public" ON "public"."rms_skills" FOR SELECT USING ((("status" = 'active'::"text") OR ("provider_id" = "auth"."uid"()) OR "public"."is_admin"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rms_skills rms_skills_update_own; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_skills_update_own'
      AND n.nspname = 'public'
      AND c.relname = 'rms_skills'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "rms_skills_update_own" ON "public"."rms_skills" FOR UPDATE USING ((("provider_id" = "auth"."uid"()) OR "public"."is_admin"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: saved_freelance_projects; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."saved_freelance_projects" ENABLE ROW LEVEL SECURITY;

--
-- Name: saved_jobs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."saved_jobs" ENABLE ROW LEVEL SECURITY;

--
-- Name: saved_jobs saved_jobs_anon_none; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'saved_jobs_anon_none'
      AND n.nspname = 'public'
      AND c.relname = 'saved_jobs'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "saved_jobs_anon_none" ON "public"."saved_jobs" TO "anon" USING (false);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: saved_jobs saved_jobs_delete_own; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'saved_jobs_delete_own'
      AND n.nspname = 'public'
      AND c.relname = 'saved_jobs'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "saved_jobs_delete_own" ON "public"."saved_jobs" FOR DELETE TO "authenticated" USING (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: saved_jobs saved_jobs_insert_own; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'saved_jobs_insert_own'
      AND n.nspname = 'public'
      AND c.relname = 'saved_jobs'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "saved_jobs_insert_own" ON "public"."saved_jobs" FOR INSERT TO "authenticated" WITH CHECK (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: saved_jobs saved_jobs_select_own; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'saved_jobs_select_own'
      AND n.nspname = 'public'
      AND c.relname = 'saved_jobs'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "saved_jobs_select_own" ON "public"."saved_jobs" FOR SELECT TO "authenticated" USING (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: job_alerts seeker_manage_own_alerts; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'seeker_manage_own_alerts'
      AND n.nspname = 'public'
      AND c.relname = 'job_alerts'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "seeker_manage_own_alerts" ON "public"."job_alerts" USING (("user_id" = "auth"."uid"())) WITH CHECK (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: interview_bookings seeker_manage_own_bookings; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'seeker_manage_own_bookings'
      AND n.nspname = 'public'
      AND c.relname = 'interview_bookings'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "seeker_manage_own_bookings" ON "public"."interview_bookings" USING (("applicant_id" = "auth"."uid"())) WITH CHECK (("applicant_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: interview_slots seeker_view_available_slots; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'seeker_view_available_slots'
      AND n.nspname = 'public'
      AND c.relname = 'interview_slots'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "seeker_view_available_slots" ON "public"."interview_slots" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."applications"
  WHERE (("applications"."job_id" = "interview_slots"."job_id") AND ("applications"."applicant_id" = "auth"."uid"()) AND ("applications"."status" = 'shortlisted'::"public"."application_status")))));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: messages sender can update own messages; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'sender can update own messages'
      AND n.nspname = 'public'
      AND c.relname = 'messages'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "sender can update own messages" ON "public"."messages" FOR UPDATE USING (("sender_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: site_reviews service role full access site_reviews; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'service role full access site_reviews'
      AND n.nspname = 'public'
      AND c.relname = 'site_reviews'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "service role full access site_reviews" ON "public"."site_reviews" USING (("auth"."role"() = 'service_role'::"text"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: referral_codes service_read; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'service_read'
      AND n.nspname = 'public'
      AND c.relname = 'referral_codes'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "service_read" ON "public"."referral_codes" FOR SELECT USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: msg91_webhook_events service_role_all; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'service_role_all'
      AND n.nspname = 'public'
      AND c.relname = 'msg91_webhook_events'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "service_role_all" ON "public"."msg91_webhook_events" USING ((("auth"."jwt"() ->> 'role'::"text") = 'service_role'::"text"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: rate_limit_buckets service_role_all; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'service_role_all'
      AND n.nspname = 'public'
      AND c.relname = 'rate_limit_buckets'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "service_role_all" ON "public"."rate_limit_buckets" USING ((("auth"."jwt"() ->> 'role'::"text") = 'service_role'::"text"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: app_settings settings_read_public; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'settings_read_public'
      AND n.nspname = 'public'
      AND c.relname = 'app_settings'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "settings_read_public" ON "public"."app_settings" FOR SELECT USING (true);
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: app_settings settings_write_admin; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'settings_write_admin'
      AND n.nspname = 'public'
      AND c.relname = 'app_settings'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "settings_write_admin" ON "public"."app_settings" USING (("auth"."role"() = 'authenticated'::"text")) WITH CHECK (("auth"."role"() = 'authenticated'::"text"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: site_reviews; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."site_reviews" ENABLE ROW LEVEL SECURITY;

--
-- Name: skill_assessments; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."skill_assessments" ENABLE ROW LEVEL SECURITY;

--
-- Name: skill_badges; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."skill_badges" ENABLE ROW LEVEL SECURITY;

--
-- Name: skill_questions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."skill_questions" ENABLE ROW LEVEL SECURITY;

--
-- Name: subscriptions sub_owner_select; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'sub_owner_select'
      AND n.nspname = 'public'
      AND c.relname = 'subscriptions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "sub_owner_select" ON "public"."subscriptions" FOR SELECT USING (("auth"."uid"() = "user_id"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: subscriptions sub_service_all; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'sub_service_all'
      AND n.nspname = 'public'
      AND c.relname = 'subscriptions'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "sub_service_all" ON "public"."subscriptions" USING ((("auth"."jwt"() ->> 'role'::"text") = 'service_role'::"text"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: subscriptions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."subscriptions" ENABLE ROW LEVEL SECURITY;

--
-- Name: email_job_alerts user_delete_own_email_alerts; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'user_delete_own_email_alerts'
      AND n.nspname = 'public'
      AND c.relname = 'email_job_alerts'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "user_delete_own_email_alerts" ON "public"."email_job_alerts" FOR DELETE TO "authenticated" USING (("lower"("email") = "lower"("auth"."email"())));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: user_reports; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."user_reports" ENABLE ROW LEVEL SECURITY;

--
-- Name: email_job_alerts user_select_own_email_alerts; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'user_select_own_email_alerts'
      AND n.nspname = 'public'
      AND c.relname = 'email_job_alerts'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "user_select_own_email_alerts" ON "public"."email_job_alerts" FOR SELECT TO "authenticated" USING (("lower"("email") = "lower"("auth"."email"())));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: live_marketplace_applications user_update_own_application; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'user_update_own_application'
      AND n.nspname = 'public'
      AND c.relname = 'live_marketplace_applications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "user_update_own_application" ON "public"."live_marketplace_applications" FOR UPDATE TO "authenticated" USING (("user_id" = "auth"."uid"())) WITH CHECK (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: email_job_alerts user_update_own_email_alerts; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'user_update_own_email_alerts'
      AND n.nspname = 'public'
      AND c.relname = 'email_job_alerts'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "user_update_own_email_alerts" ON "public"."email_job_alerts" FOR UPDATE TO "authenticated" USING (("lower"("email") = "lower"("auth"."email"()))) WITH CHECK (("lower"("email") = "lower"("auth"."email"())));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: live_marketplace_applications users_delete_own_applications; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'users_delete_own_applications'
      AND n.nspname = 'public'
      AND c.relname = 'live_marketplace_applications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "users_delete_own_applications" ON "public"."live_marketplace_applications" FOR DELETE TO "authenticated" USING (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: live_marketplace_applications users_insert_own_applications; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'users_insert_own_applications'
      AND n.nspname = 'public'
      AND c.relname = 'live_marketplace_applications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "users_insert_own_applications" ON "public"."live_marketplace_applications" FOR INSERT TO "authenticated" WITH CHECK (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: live_marketplace_applications users_select_own_applications; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'users_select_own_applications'
      AND n.nspname = 'public'
      AND c.relname = 'live_marketplace_applications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "users_select_own_applications" ON "public"."live_marketplace_applications" FOR SELECT TO "authenticated" USING (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: live_marketplace_applications users_update_own_applications; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'users_update_own_applications'
      AND n.nspname = 'public'
      AND c.relname = 'live_marketplace_applications'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "users_update_own_applications" ON "public"."live_marketplace_applications" FOR UPDATE TO "authenticated" USING (("user_id" = "auth"."uid"())) WITH CHECK (("user_id" = "auth"."uid"()));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: wallet_transactions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."wallet_transactions" ENABLE ROW LEVEL SECURITY;

--
-- Name: wallets; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."wallets" ENABLE ROW LEVEL SECURITY;

--
-- Name: webhook_events; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."webhook_events" ENABLE ROW LEVEL SECURITY;

--
-- Name: webhook_events webhook_service_all; Type: POLICY; Schema: public; Owner: -
--

DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'webhook_service_all'
      AND n.nspname = 'public'
      AND c.relname = 'webhook_events'
  ) THEN
    EXECUTE $pg_schema_sql$
CREATE POLICY "webhook_service_all" ON "public"."webhook_events" USING ((("auth"."jwt"() ->> 'role'::"text") = 'service_role'::"text"));
$pg_schema_sql$;
  END IF;
END
$pg_schema_restore$;


--
-- Name: withdrawal_requests; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE "public"."withdrawal_requests" ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--




-- ============================================================
-- SECTION: DIFF FILTER OBJECTS
-- ============================================================
-- Objects that match diff-filter.json but cannot be represented
-- precisely by pg_dump --filter.

-- auth.users trigger: on_auth_user_created
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger t
    JOIN pg_class c ON c.oid = t.tgrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE NOT t.tgisinternal
      AND t.tgname = 'on_auth_user_created'
      AND n.nspname = 'auth'
      AND c.relname = 'users'
  ) THEN
    EXECUTE 'CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();';
  END IF;
END
$pg_schema_restore$;
-- policy: "Auth delete releases" on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Auth delete releases'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY "Auth delete releases" ON storage.objects AS PERMISSIVE FOR DELETE TO PUBLIC USING (((bucket_id = ''releases''::text) AND (auth.role() = ''authenticated''::text)));';
  END IF;
END
$pg_schema_restore$;
-- policy: "Auth update releases" on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Auth update releases'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY "Auth update releases" ON storage.objects AS PERMISSIVE FOR UPDATE TO PUBLIC USING (((bucket_id = ''releases''::text) AND (auth.role() = ''authenticated''::text)));';
  END IF;
END
$pg_schema_restore$;
-- policy: "Auth upload releases" on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Auth upload releases'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY "Auth upload releases" ON storage.objects AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (((bucket_id = ''releases''::text) AND (auth.role() = ''authenticated''::text)));';
  END IF;
END
$pg_schema_restore$;
-- policy: "Authenticated users can upload resumes" on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Authenticated users can upload resumes'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY "Authenticated users can upload resumes" ON storage.objects AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((bucket_id = ''resumes''::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));';
  END IF;
END
$pg_schema_restore$;
-- policy: "Company logos are publicly readable" on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Company logos are publicly readable'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY "Company logos are publicly readable" ON storage.objects AS PERMISSIVE FOR SELECT TO PUBLIC USING ((bucket_id = ''company-logos''::text));';
  END IF;
END
$pg_schema_restore$;
-- policy: "Employers can delete their logo" on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers can delete their logo'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY "Employers can delete their logo" ON storage.objects AS PERMISSIVE FOR DELETE TO authenticated USING (((bucket_id = ''company-logos''::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));';
  END IF;
END
$pg_schema_restore$;
-- policy: "Employers can update their logo" on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers can update their logo'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY "Employers can update their logo" ON storage.objects AS PERMISSIVE FOR UPDATE TO authenticated USING (((bucket_id = ''company-logos''::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));';
  END IF;
END
$pg_schema_restore$;
-- policy: "Employers can upload their logo" on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Employers can upload their logo'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY "Employers can upload their logo" ON storage.objects AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((bucket_id = ''company-logos''::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));';
  END IF;
END
$pg_schema_restore$;
-- policy: "Public avatar access" on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Public avatar access'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY "Public avatar access" ON storage.objects AS PERMISSIVE FOR SELECT TO anon, authenticated USING ((bucket_id = ''avatars''::text));';
  END IF;
END
$pg_schema_restore$;
-- policy: "Public read releases" on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Public read releases'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY "Public read releases" ON storage.objects AS PERMISSIVE FOR SELECT TO PUBLIC USING ((bucket_id = ''releases''::text));';
  END IF;
END
$pg_schema_restore$;
-- policy: "Users can update own avatar" on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can update own avatar'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY "Users can update own avatar" ON storage.objects AS PERMISSIVE FOR UPDATE TO authenticated USING (((bucket_id = ''avatars''::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));';
  END IF;
END
$pg_schema_restore$;
-- policy: "Users can upload own avatar" on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can upload own avatar'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY "Users can upload own avatar" ON storage.objects AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((bucket_id = ''avatars''::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));';
  END IF;
END
$pg_schema_restore$;
-- policy: "Users can view own resumes" on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'Users can view own resumes'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY "Users can view own resumes" ON storage.objects AS PERMISSIVE FOR SELECT TO authenticated USING (((bucket_id = ''resumes''::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));';
  END IF;
END
$pg_schema_restore$;
-- policy: admin_read_all_proofs on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'admin_read_all_proofs'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY admin_read_all_proofs ON storage.objects AS PERMISSIVE FOR SELECT TO authenticated USING (((bucket_id = ''task-proofs''::text) AND (EXISTS ( SELECT 1
   FROM public.profiles
  WHERE ((profiles.id = auth.uid()) AND (profiles.role = ''admin''::public.user_role))))));';
  END IF;
END
$pg_schema_restore$;
-- policy: company_images_auth_delete on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'company_images_auth_delete'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY company_images_auth_delete ON storage.objects AS PERMISSIVE FOR DELETE TO authenticated USING (((bucket_id = ''company-images''::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));';
  END IF;
END
$pg_schema_restore$;
-- policy: company_images_auth_insert on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'company_images_auth_insert'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY company_images_auth_insert ON storage.objects AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((bucket_id = ''company-images''::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));';
  END IF;
END
$pg_schema_restore$;
-- policy: company_images_auth_update on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'company_images_auth_update'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY company_images_auth_update ON storage.objects AS PERMISSIVE FOR UPDATE TO authenticated USING (((bucket_id = ''company-images''::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));';
  END IF;
END
$pg_schema_restore$;
-- policy: company_images_public_read on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'company_images_public_read'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY company_images_public_read ON storage.objects AS PERMISSIVE FOR SELECT TO PUBLIC USING ((bucket_id = ''company-images''::text));';
  END IF;
END
$pg_schema_restore$;
-- policy: rms_banner_provider_delete on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_banner_provider_delete'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY rms_banner_provider_delete ON storage.objects AS PERMISSIVE FOR DELETE TO PUBLIC USING (((bucket_id = ''rms-skill-banners''::text) AND ((auth.uid())::text = (storage.foldername(name))[1])));';
  END IF;
END
$pg_schema_restore$;
-- policy: rms_banner_provider_insert on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_banner_provider_insert'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY rms_banner_provider_insert ON storage.objects AS PERMISSIVE FOR INSERT TO PUBLIC WITH CHECK (((bucket_id = ''rms-skill-banners''::text) AND ((auth.uid())::text = (storage.foldername(name))[1])));';
  END IF;
END
$pg_schema_restore$;
-- policy: rms_banner_provider_update on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_banner_provider_update'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY rms_banner_provider_update ON storage.objects AS PERMISSIVE FOR UPDATE TO PUBLIC USING (((bucket_id = ''rms-skill-banners''::text) AND ((auth.uid())::text = (storage.foldername(name))[1])));';
  END IF;
END
$pg_schema_restore$;
-- policy: rms_banner_public_read on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'rms_banner_public_read'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY rms_banner_public_read ON storage.objects AS PERMISSIVE FOR SELECT TO PUBLIC USING ((bucket_id = ''rms-skill-banners''::text));';
  END IF;
END
$pg_schema_restore$;
-- policy: user_read_own_proof on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'user_read_own_proof'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY user_read_own_proof ON storage.objects AS PERMISSIVE FOR SELECT TO authenticated USING (((bucket_id = ''task-proofs''::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));';
  END IF;
END
$pg_schema_restore$;
-- policy: user_upload_proof on storage.objects
DO $pg_schema_restore$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy pol
    JOIN pg_class c ON c.oid = pol.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE pol.polname = 'user_upload_proof'
      AND n.nspname = 'storage'
      AND c.relname = 'objects'
  ) THEN
    EXECUTE 'CREATE POLICY user_upload_proof ON storage.objects AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((bucket_id = ''task-proofs''::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));';
  END IF;
END
$pg_schema_restore$;
-- publication table: supabase_realtime -> public.freelance_bids
DO $pg_schema_restore$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') AND NOT EXISTS (
    SELECT 1 FROM pg_publication_rel pr
    JOIN pg_publication p ON p.oid = pr.prpubid
    WHERE p.pubname = 'supabase_realtime'
      AND pr.prrelid = to_regclass('public.freelance_bids')
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.freelance_bids;';
  END IF;
END
$pg_schema_restore$;
-- publication table: supabase_realtime -> public.messages
DO $pg_schema_restore$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') AND NOT EXISTS (
    SELECT 1 FROM pg_publication_rel pr
    JOIN pg_publication p ON p.oid = pr.prpubid
    WHERE p.pubname = 'supabase_realtime'
      AND pr.prrelid = to_regclass('public.messages')
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;';
  END IF;
END
$pg_schema_restore$;

-- ============================================================
-- SECTION: STORAGE BUCKETS DATA
-- ============================================================

INSERT INTO "storage"."buckets" ("id", "name", "owner", "created_at", "updated_at", "public", "avif_autodetection", "file_size_limit", "allowed_mime_types", "owner_id", "type") VALUES ('avatars', 'avatars', NULL, '2026-06-28 14:52:55.396894+00', '2026-06-28 14:52:55.396894+00', 'true', 'false', NULL, NULL, NULL, 'STANDARD') ON CONFLICT ("id") DO UPDATE SET "name" = EXCLUDED."name", "owner" = EXCLUDED."owner", "created_at" = EXCLUDED."created_at", "updated_at" = EXCLUDED."updated_at", "public" = EXCLUDED."public", "avif_autodetection" = EXCLUDED."avif_autodetection", "file_size_limit" = EXCLUDED."file_size_limit", "allowed_mime_types" = EXCLUDED."allowed_mime_types", "owner_id" = EXCLUDED."owner_id", "type" = EXCLUDED."type";
INSERT INTO "storage"."buckets" ("id", "name", "owner", "created_at", "updated_at", "public", "avif_autodetection", "file_size_limit", "allowed_mime_types", "owner_id", "type") VALUES ('company-images', 'company-images', NULL, '2026-06-29 10:40:50.081731+00', '2026-06-29 10:40:50.081731+00', 'true', 'false', '5242880', '{image/jpeg,image/png,image/webp,image/gif,image/avif}', NULL, 'STANDARD') ON CONFLICT ("id") DO UPDATE SET "name" = EXCLUDED."name", "owner" = EXCLUDED."owner", "created_at" = EXCLUDED."created_at", "updated_at" = EXCLUDED."updated_at", "public" = EXCLUDED."public", "avif_autodetection" = EXCLUDED."avif_autodetection", "file_size_limit" = EXCLUDED."file_size_limit", "allowed_mime_types" = EXCLUDED."allowed_mime_types", "owner_id" = EXCLUDED."owner_id", "type" = EXCLUDED."type";
INSERT INTO "storage"."buckets" ("id", "name", "owner", "created_at", "updated_at", "public", "avif_autodetection", "file_size_limit", "allowed_mime_types", "owner_id", "type") VALUES ('company-logos', 'company-logos', NULL, '2026-06-29 09:26:15.964306+00', '2026-06-29 09:26:15.964306+00', 'true', 'false', '1048576', '{image/jpeg,image/png,image/gif,image/webp,image/avif}', NULL, 'STANDARD') ON CONFLICT ("id") DO UPDATE SET "name" = EXCLUDED."name", "owner" = EXCLUDED."owner", "created_at" = EXCLUDED."created_at", "updated_at" = EXCLUDED."updated_at", "public" = EXCLUDED."public", "avif_autodetection" = EXCLUDED."avif_autodetection", "file_size_limit" = EXCLUDED."file_size_limit", "allowed_mime_types" = EXCLUDED."allowed_mime_types", "owner_id" = EXCLUDED."owner_id", "type" = EXCLUDED."type";
INSERT INTO "storage"."buckets" ("id", "name", "owner", "created_at", "updated_at", "public", "avif_autodetection", "file_size_limit", "allowed_mime_types", "owner_id", "type") VALUES ('generated-media', 'generated-media', NULL, '2026-07-06 08:31:37.120451+00', '2026-07-06 08:31:37.120451+00', 'true', 'false', NULL, NULL, NULL, 'STANDARD') ON CONFLICT ("id") DO UPDATE SET "name" = EXCLUDED."name", "owner" = EXCLUDED."owner", "created_at" = EXCLUDED."created_at", "updated_at" = EXCLUDED."updated_at", "public" = EXCLUDED."public", "avif_autodetection" = EXCLUDED."avif_autodetection", "file_size_limit" = EXCLUDED."file_size_limit", "allowed_mime_types" = EXCLUDED."allowed_mime_types", "owner_id" = EXCLUDED."owner_id", "type" = EXCLUDED."type";
INSERT INTO "storage"."buckets" ("id", "name", "owner", "created_at", "updated_at", "public", "avif_autodetection", "file_size_limit", "allowed_mime_types", "owner_id", "type") VALUES ('releases', 'releases', NULL, '2026-08-16 10:18:02.170814+00', '2026-08-16 10:18:02.170814+00', 'true', 'false', '209715200', '{application/vnd.android.package-archive,application/octet-stream}', NULL, 'STANDARD') ON CONFLICT ("id") DO UPDATE SET "name" = EXCLUDED."name", "owner" = EXCLUDED."owner", "created_at" = EXCLUDED."created_at", "updated_at" = EXCLUDED."updated_at", "public" = EXCLUDED."public", "avif_autodetection" = EXCLUDED."avif_autodetection", "file_size_limit" = EXCLUDED."file_size_limit", "allowed_mime_types" = EXCLUDED."allowed_mime_types", "owner_id" = EXCLUDED."owner_id", "type" = EXCLUDED."type";
INSERT INTO "storage"."buckets" ("id", "name", "owner", "created_at", "updated_at", "public", "avif_autodetection", "file_size_limit", "allowed_mime_types", "owner_id", "type") VALUES ('resumes', 'resumes', NULL, '2026-06-28 14:52:55.396894+00', '2026-06-28 14:52:55.396894+00', 'false', 'false', NULL, NULL, NULL, 'STANDARD') ON CONFLICT ("id") DO UPDATE SET "name" = EXCLUDED."name", "owner" = EXCLUDED."owner", "created_at" = EXCLUDED."created_at", "updated_at" = EXCLUDED."updated_at", "public" = EXCLUDED."public", "avif_autodetection" = EXCLUDED."avif_autodetection", "file_size_limit" = EXCLUDED."file_size_limit", "allowed_mime_types" = EXCLUDED."allowed_mime_types", "owner_id" = EXCLUDED."owner_id", "type" = EXCLUDED."type";
INSERT INTO "storage"."buckets" ("id", "name", "owner", "created_at", "updated_at", "public", "avif_autodetection", "file_size_limit", "allowed_mime_types", "owner_id", "type") VALUES ('rms-skill-banners', 'rms-skill-banners', NULL, '2026-08-17 16:14:37.535189+00', '2026-08-17 16:14:37.535189+00', 'true', 'false', '5242880', '{image/jpeg,image/png,image/webp,image/avif}', NULL, 'STANDARD') ON CONFLICT ("id") DO UPDATE SET "name" = EXCLUDED."name", "owner" = EXCLUDED."owner", "created_at" = EXCLUDED."created_at", "updated_at" = EXCLUDED."updated_at", "public" = EXCLUDED."public", "avif_autodetection" = EXCLUDED."avif_autodetection", "file_size_limit" = EXCLUDED."file_size_limit", "allowed_mime_types" = EXCLUDED."allowed_mime_types", "owner_id" = EXCLUDED."owner_id", "type" = EXCLUDED."type";
INSERT INTO "storage"."buckets" ("id", "name", "owner", "created_at", "updated_at", "public", "avif_autodetection", "file_size_limit", "allowed_mime_types", "owner_id", "type") VALUES ('task-proofs', 'task-proofs', NULL, '2026-08-07 18:29:34.059504+00', '2026-08-07 18:29:34.059504+00', 'false', 'false', '5242880', '{image/jpeg,image/png,image/webp,image/gif,application/pdf}', NULL, 'STANDARD') ON CONFLICT ("id") DO UPDATE SET "name" = EXCLUDED."name", "owner" = EXCLUDED."owner", "created_at" = EXCLUDED."created_at", "updated_at" = EXCLUDED."updated_at", "public" = EXCLUDED."public", "avif_autodetection" = EXCLUDED."avif_autodetection", "file_size_limit" = EXCLUDED."file_size_limit", "allowed_mime_types" = EXCLUDED."allowed_mime_types", "owner_id" = EXCLUDED."owner_id", "type" = EXCLUDED."type";

-- ============================================================
-- SECTION: CRON JOBS
-- ============================================================
-- 用户自定义 pg_cron 任务。

DO $pg_cron_restore$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'expire-subscriptions-daily') THEN
    PERFORM cron.alter_job(
      job_id := (SELECT jobid FROM cron.job WHERE jobname = 'expire-subscriptions-daily'),
      schedule := '0 0 * * *',
      command := '
    UPDATE subscriptions
    SET status = ''expired''
    WHERE status = ''active''
      AND ends_at IS NOT NULL
      AND ends_at < NOW();
  ',
      active := true
    );
  ELSE
    PERFORM cron.schedule('expire-subscriptions-daily', '0 0 * * *', '
    UPDATE subscriptions
    SET status = ''expired''
    WHERE status = ''active''
      AND ends_at IS NOT NULL
      AND ends_at < NOW();
  ');
  END IF;
END
$pg_cron_restore$;
DO $pg_cron_restore$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'auto-renew-freelance-projects') THEN
    PERFORM cron.alter_job(
      job_id := (SELECT jobid FROM cron.job WHERE jobname = 'auto-renew-freelance-projects'),
      schedule := '* * * * *',
      command := '
    UPDATE freelance_projects
    SET
      expires_at = now() + interval ''60 minutes'',
      updated_at = now()
    WHERE
      status     = ''open''
      AND expires_at < now();
  ',
      active := true
    );
  ELSE
    PERFORM cron.schedule('auto-renew-freelance-projects', '* * * * *', '
    UPDATE freelance_projects
    SET
      expires_at = now() + interval ''60 minutes'',
      updated_at = now()
    WHERE
      status     = ''open''
      AND expires_at < now();
  ');
  END IF;
END
$pg_cron_restore$;
DO $pg_cron_restore$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'daily-push-digest') THEN
    PERFORM cron.alter_job(
      job_id := (SELECT jobid FROM cron.job WHERE jobname = 'daily-push-digest'),
      schedule := '0 8 * * *',
      command := '
    SELECT net.http_post(
      url     := (select decrypted_secret from vault.decrypted_secrets where name = ''project_url'') || ''/functions/v1/daily-push-digest'',
      headers := jsonb_build_object(
        ''Content-Type'',  ''application/json'',
        ''apikey'', (select decrypted_secret from vault.decrypted_secrets where name = ''publishable_key'')
      ),
      body    := ''{}''::jsonb
    ) as request_id;
  ',
      active := true
    );
  ELSE
    PERFORM cron.schedule('daily-push-digest', '0 8 * * *', '
    SELECT net.http_post(
      url     := (select decrypted_secret from vault.decrypted_secrets where name = ''project_url'') || ''/functions/v1/daily-push-digest'',
      headers := jsonb_build_object(
        ''Content-Type'',  ''application/json'',
        ''apikey'', (select decrypted_secret from vault.decrypted_secrets where name = ''publishable_key'')
      ),
      body    := ''{}''::jsonb
    ) as request_id;
  ');
  END IF;
END
$pg_cron_restore$;
DO $pg_cron_restore$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'auto-approve-micro-tasks') THEN
    PERFORM cron.alter_job(
      job_id := (SELECT jobid FROM cron.job WHERE jobname = 'auto-approve-micro-tasks'),
      schedule := '0 * * * *',
      command := ' SELECT public.auto_approve_stale_micro_tasks(); ',
      active := true
    );
  ELSE
    PERFORM cron.schedule('auto-approve-micro-tasks', '0 * * * *', ' SELECT public.auto_approve_stale_micro_tasks(); ');
  END IF;
END
$pg_cron_restore$;
