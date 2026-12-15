
-- Allow authenticated users to SELECT/UPDATE/DELETE their own email_job_alerts by email
CREATE POLICY "user_select_own_email_alerts"
  ON public.email_job_alerts FOR SELECT
  TO authenticated
  USING (lower(email) = lower(auth.email()));

CREATE POLICY "user_update_own_email_alerts"
  ON public.email_job_alerts FOR UPDATE
  TO authenticated
  USING (lower(email) = lower(auth.email()))
  WITH CHECK (lower(email) = lower(auth.email()));

CREATE POLICY "user_delete_own_email_alerts"
  ON public.email_job_alerts FOR DELETE
  TO authenticated
  USING (lower(email) = lower(auth.email()));
