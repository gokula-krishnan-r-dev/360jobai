
-- ============================================================
-- RentMySkill Module — DB Schema
-- Reuses existing: auth.users, profiles, subscriptions tables
-- ============================================================

-- 1. Skill Categories
CREATE TABLE rms_categories (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL UNIQUE,
  slug        text NOT NULL UNIQUE,
  icon        text,
  description text,
  is_active   boolean NOT NULL DEFAULT true,
  sort_order  int NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- 2. Skills (provider listings)
CREATE TABLE rms_skills (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id      uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  category_id      uuid NOT NULL REFERENCES rms_categories(id),
  title            text NOT NULL,
  description      text NOT NULL,
  experience_years int NOT NULL DEFAULT 0,
  hourly_price     numeric(10,2),
  daily_price      numeric(10,2),
  project_price    numeric(10,2),
  location         text,
  is_online        boolean NOT NULL DEFAULT true,
  is_offline       boolean NOT NULL DEFAULT false,
  is_available_now boolean NOT NULL DEFAULT false,
  status           text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','draft','paused','rejected')),
  rejection_reason text,
  avg_rating       numeric(3,2) NOT NULL DEFAULT 0,
  total_reviews    int NOT NULL DEFAULT 0,
  total_bookings   int NOT NULL DEFAULT 0,
  total_earnings   numeric(12,2) NOT NULL DEFAULT 0,
  tags             text[] NOT NULL DEFAULT '{}',
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

-- 3. Skill Portfolio items
CREATE TABLE rms_portfolios (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_id    uuid NOT NULL REFERENCES rms_skills(id) ON DELETE CASCADE,
  provider_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  title       text NOT NULL,
  description text,
  image_url   text,
  project_url text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- 4. Enquiries (customer → provider)
CREATE TABLE rms_enquiries (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_id      uuid NOT NULL REFERENCES rms_skills(id) ON DELETE CASCADE,
  provider_id   uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  customer_id   uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  message       text NOT NULL,
  budget        numeric(10,2),
  service_type  text CHECK (service_type IN ('hourly','daily','project')),
  status        text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','rejected','cancelled')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- 5. Bookings
CREATE TABLE rms_bookings (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id    uuid REFERENCES rms_enquiries(id),
  skill_id      uuid NOT NULL REFERENCES rms_skills(id) ON DELETE CASCADE,
  provider_id   uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  customer_id   uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  service_type  text NOT NULL CHECK (service_type IN ('hourly','daily','project')),
  amount        numeric(10,2) NOT NULL,
  scheduled_at  timestamptz,
  notes         text,
  status        text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','in_progress','completed','cancelled')),
  completed_at  timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- 6. Reviews
CREATE TABLE rms_reviews (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id  uuid NOT NULL REFERENCES rms_bookings(id) ON DELETE CASCADE,
  skill_id    uuid NOT NULL REFERENCES rms_skills(id) ON DELETE CASCADE,
  provider_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  customer_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  rating      int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_text text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE(booking_id, customer_id)
);

-- 7. Notifications
CREATE TABLE rms_notifications (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type        text NOT NULL,
  title       text NOT NULL,
  body        text NOT NULL,
  data        jsonb,
  is_read     boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- 8. Reports
CREATE TABLE rms_reports (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id  uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  reported_id  uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  skill_id     uuid REFERENCES rms_skills(id) ON DELETE SET NULL,
  reason       text NOT NULL,
  details      text,
  status       text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','reviewed','resolved','dismissed')),
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- ── Indexes for performance ──────────────────────────────────────────────────
CREATE INDEX rms_skills_provider_id_idx ON rms_skills(provider_id);
CREATE INDEX rms_skills_category_id_idx ON rms_skills(category_id);
CREATE INDEX rms_skills_status_idx ON rms_skills(status);
CREATE INDEX rms_skills_is_available_now_idx ON rms_skills(is_available_now);
CREATE INDEX rms_enquiries_provider_id_idx ON rms_enquiries(provider_id);
CREATE INDEX rms_enquiries_customer_id_idx ON rms_enquiries(customer_id);
CREATE INDEX rms_bookings_provider_id_idx ON rms_bookings(provider_id);
CREATE INDEX rms_bookings_customer_id_idx ON rms_bookings(customer_id);
CREATE INDEX rms_reviews_skill_id_idx ON rms_reviews(skill_id);
CREATE INDEX rms_notifications_user_id_idx ON rms_notifications(user_id);

-- ── updated_at auto-trigger ──────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

CREATE TRIGGER rms_skills_updated BEFORE UPDATE ON rms_skills FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER rms_enquiries_updated BEFORE UPDATE ON rms_enquiries FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER rms_bookings_updated BEFORE UPDATE ON rms_bookings FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── avg_rating auto-update after review insert ────────────────────────────
CREATE OR REPLACE FUNCTION refresh_skill_rating()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE rms_skills
  SET avg_rating   = (SELECT COALESCE(AVG(rating),0) FROM rms_reviews WHERE skill_id = NEW.skill_id),
      total_reviews= (SELECT COUNT(*)               FROM rms_reviews WHERE skill_id = NEW.skill_id)
  WHERE id = NEW.skill_id;
  RETURN NEW;
END;
$$;
CREATE TRIGGER rms_reviews_refresh AFTER INSERT OR DELETE ON rms_reviews FOR EACH ROW EXECUTE FUNCTION refresh_skill_rating();

-- ── bookings count & earnings update ─────────────────────────────────────
CREATE OR REPLACE FUNCTION refresh_skill_bookings()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE rms_skills
  SET total_bookings = (SELECT COUNT(*) FROM rms_bookings WHERE skill_id = NEW.skill_id AND status='completed'),
      total_earnings = (SELECT COALESCE(SUM(amount),0) FROM rms_bookings WHERE skill_id = NEW.skill_id AND provider_id = NEW.provider_id AND status='completed')
  WHERE id = NEW.skill_id;
  RETURN NEW;
END;
$$;
CREATE TRIGGER rms_bookings_refresh AFTER INSERT OR UPDATE ON rms_bookings FOR EACH ROW EXECUTE FUNCTION refresh_skill_bookings();

-- ── RLS ──────────────────────────────────────────────────────────────────────
ALTER TABLE rms_categories  ENABLE ROW LEVEL SECURITY;
ALTER TABLE rms_skills      ENABLE ROW LEVEL SECURITY;
ALTER TABLE rms_portfolios  ENABLE ROW LEVEL SECURITY;
ALTER TABLE rms_enquiries   ENABLE ROW LEVEL SECURITY;
ALTER TABLE rms_bookings    ENABLE ROW LEVEL SECURITY;
ALTER TABLE rms_reviews     ENABLE ROW LEVEL SECURITY;
ALTER TABLE rms_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE rms_reports     ENABLE ROW LEVEL SECURITY;

-- Helper: is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS(SELECT 1 FROM profiles WHERE id=auth.uid() AND role='admin');
$$;

-- rms_categories: public read, admin write
CREATE POLICY "rms_cat_read"    ON rms_categories FOR SELECT USING (true);
CREATE POLICY "rms_cat_insert"  ON rms_categories FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "rms_cat_update"  ON rms_categories FOR UPDATE USING (is_admin());
CREATE POLICY "rms_cat_delete"  ON rms_categories FOR DELETE USING (is_admin());

-- rms_skills: public can read active, providers manage own, admin all
CREATE POLICY "rms_skills_read_public"  ON rms_skills FOR SELECT USING (status='active' OR provider_id=auth.uid() OR is_admin());
CREATE POLICY "rms_skills_insert"       ON rms_skills FOR INSERT WITH CHECK (provider_id=auth.uid());
CREATE POLICY "rms_skills_update_own"   ON rms_skills FOR UPDATE USING (provider_id=auth.uid() OR is_admin());
CREATE POLICY "rms_skills_delete_own"   ON rms_skills FOR DELETE USING (provider_id=auth.uid() OR is_admin());

-- rms_portfolios: public read for active skill owner, provider manages own
CREATE POLICY "rms_portfolio_read"   ON rms_portfolios FOR SELECT USING (true);
CREATE POLICY "rms_portfolio_insert" ON rms_portfolios FOR INSERT WITH CHECK (provider_id=auth.uid());
CREATE POLICY "rms_portfolio_update" ON rms_portfolios FOR UPDATE USING (provider_id=auth.uid());
CREATE POLICY "rms_portfolio_delete" ON rms_portfolios FOR DELETE USING (provider_id=auth.uid() OR is_admin());

-- rms_enquiries: customer & provider can see own
CREATE POLICY "rms_enq_read"   ON rms_enquiries FOR SELECT USING (customer_id=auth.uid() OR provider_id=auth.uid() OR is_admin());
CREATE POLICY "rms_enq_insert" ON rms_enquiries FOR INSERT WITH CHECK (customer_id=auth.uid());
CREATE POLICY "rms_enq_update" ON rms_enquiries FOR UPDATE USING (customer_id=auth.uid() OR provider_id=auth.uid() OR is_admin());
CREATE POLICY "rms_enq_delete" ON rms_enquiries FOR DELETE USING (is_admin());

-- rms_bookings
CREATE POLICY "rms_book_read"   ON rms_bookings FOR SELECT USING (customer_id=auth.uid() OR provider_id=auth.uid() OR is_admin());
CREATE POLICY "rms_book_insert" ON rms_bookings FOR INSERT WITH CHECK (customer_id=auth.uid());
CREATE POLICY "rms_book_update" ON rms_bookings FOR UPDATE USING (customer_id=auth.uid() OR provider_id=auth.uid() OR is_admin());
CREATE POLICY "rms_book_delete" ON rms_bookings FOR DELETE USING (is_admin());

-- rms_reviews
CREATE POLICY "rms_rev_read"   ON rms_reviews FOR SELECT USING (true);
CREATE POLICY "rms_rev_insert" ON rms_reviews FOR INSERT WITH CHECK (customer_id=auth.uid());
CREATE POLICY "rms_rev_update" ON rms_reviews FOR UPDATE USING (customer_id=auth.uid());
CREATE POLICY "rms_rev_delete" ON rms_reviews FOR DELETE USING (customer_id=auth.uid() OR is_admin());

-- rms_notifications
CREATE POLICY "rms_notif_read"   ON rms_notifications FOR SELECT USING (user_id=auth.uid() OR is_admin());
CREATE POLICY "rms_notif_insert" ON rms_notifications FOR INSERT WITH CHECK (is_admin() OR user_id=auth.uid());
CREATE POLICY "rms_notif_update" ON rms_notifications FOR UPDATE USING (user_id=auth.uid());
CREATE POLICY "rms_notif_delete" ON rms_notifications FOR DELETE USING (user_id=auth.uid() OR is_admin());

-- rms_reports
CREATE POLICY "rms_rep_read"   ON rms_reports FOR SELECT USING (reporter_id=auth.uid() OR is_admin());
CREATE POLICY "rms_rep_insert" ON rms_reports FOR INSERT WITH CHECK (reporter_id=auth.uid());
CREATE POLICY "rms_rep_update" ON rms_reports FOR UPDATE USING (is_admin());
CREATE POLICY "rms_rep_delete" ON rms_reports FOR DELETE USING (is_admin());

-- ── Seed default categories ───────────────────────────────────────────────
INSERT INTO rms_categories (name, slug, icon, description, sort_order) VALUES
  ('Web Development',        'web-development',        'Globe',         'Frontend, backend, full-stack web projects',   1),
  ('Mobile Development',     'mobile-development',     'Smartphone',    'iOS, Android, React Native, Flutter apps',     2),
  ('Graphic Design',         'graphic-design',         'Palette',       'Logos, branding, illustration, UI design',     3),
  ('Content Writing',        'content-writing',        'PenLine',       'Blog posts, copywriting, technical writing',   4),
  ('Digital Marketing',      'digital-marketing',      'Megaphone',     'SEO, social media, ads, email marketing',      5),
  ('Video & Animation',      'video-animation',        'Video',         'Video editing, motion graphics, reels',        6),
  ('Data Entry & Research',  'data-entry',             'ClipboardList', 'Data entry, web research, spreadsheets',       7),
  ('Teaching & Tutoring',    'teaching-tutoring',      'GraduationCap', 'Academic tutoring, skill training, coaching',  8),
  ('Photography',            'photography',            'Camera',        'Product, event, portrait photography',         9),
  ('Translation',            'translation',            'Languages',     'Document, app, website translation',          10),
  ('Accounting & Finance',   'accounting-finance',     'Calculator',    'Bookkeeping, tax filing, financial analysis',  11),
  ('Legal Services',         'legal-services',         'Scale',         'Contracts, legal drafting, compliance',       12),
  ('Music & Audio',          'music-audio',            'Music',         'Music production, voice-over, podcast',       13),
  ('HR & Recruitment',       'hr-recruitment',         'Users',         'Hiring, resume review, HR consulting',        14),
  ('Other Skills',           'other-skills',           'Briefcase',     'Skills that don''t fit other categories',     15)
ON CONFLICT (slug) DO NOTHING;
