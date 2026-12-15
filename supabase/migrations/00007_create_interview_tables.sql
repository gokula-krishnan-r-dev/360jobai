
-- Interview slots: employer creates available windows for a specific job
CREATE TABLE interview_slots (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_id    uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  job_id         uuid NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  start_time     timestamptz NOT NULL,
  end_time       timestamptz NOT NULL,
  notes          text,
  created_at     timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT valid_slot_times CHECK (end_time > start_time)
);

ALTER TABLE interview_slots ENABLE ROW LEVEL SECURITY;

-- Employer full access to own slots
CREATE POLICY "employer_manage_own_slots"
  ON interview_slots FOR ALL
  USING (employer_id = auth.uid())
  WITH CHECK (employer_id = auth.uid());

-- Seekers can view slots for jobs where their application is shortlisted
CREATE POLICY "seeker_view_available_slots"
  ON interview_slots FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM applications
      WHERE applications.job_id = interview_slots.job_id
        AND applications.applicant_id = auth.uid()
        AND applications.status = 'shortlisted'
    )
  );

-- Anon: no access
CREATE POLICY "anon_no_slots"
  ON interview_slots FOR ALL
  TO anon
  USING (false);

-- -------------------------------------------------------
-- Interview bookings: seeker books one slot per application
CREATE TABLE interview_bookings (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_id         uuid NOT NULL REFERENCES interview_slots(id) ON DELETE CASCADE,
  application_id  uuid NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  applicant_id    uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  status          text NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
  seeker_notes    text,
  created_at      timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT one_booking_per_slot    UNIQUE (slot_id),
  CONSTRAINT one_booking_per_application UNIQUE (application_id)
);

ALTER TABLE interview_bookings ENABLE ROW LEVEL SECURITY;

-- Seeker: full access to own bookings
CREATE POLICY "seeker_manage_own_bookings"
  ON interview_bookings FOR ALL
  USING (applicant_id = auth.uid())
  WITH CHECK (applicant_id = auth.uid());

-- Employer: read bookings for their slots
CREATE POLICY "employer_view_bookings"
  ON interview_bookings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM interview_slots
      WHERE interview_slots.id = interview_bookings.slot_id
        AND interview_slots.employer_id = auth.uid()
    )
  );

-- Anon: no access
CREATE POLICY "anon_no_bookings"
  ON interview_bookings FOR ALL
  TO anon
  USING (false);

-- Indexes for common query patterns
CREATE INDEX idx_interview_slots_job_id     ON interview_slots(job_id);
CREATE INDEX idx_interview_slots_employer_id ON interview_slots(employer_id);
CREATE INDEX idx_interview_bookings_slot_id  ON interview_bookings(slot_id);
CREATE INDEX idx_interview_bookings_app_id   ON interview_bookings(application_id);
CREATE INDEX idx_interview_bookings_applicant ON interview_bookings(applicant_id);
