
-- Track which booking has been reviewed to prevent duplicates
ALTER TABLE rms_bookings ADD COLUMN IF NOT EXISTS review_id uuid REFERENCES rms_reviews(id) ON DELETE SET NULL;

-- Backfill: link any existing reviews back to their bookings
UPDATE rms_bookings b
SET review_id = r.id
FROM rms_reviews r
WHERE r.booking_id = b.id AND b.review_id IS NULL;

-- Auto-link new reviews to their booking
CREATE OR REPLACE FUNCTION link_review_to_booking()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE rms_bookings SET review_id = NEW.id WHERE id = NEW.booking_id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS rms_review_link ON rms_reviews;
CREATE TRIGGER rms_review_link
  AFTER INSERT ON rms_reviews
  FOR EACH ROW EXECUTE FUNCTION link_review_to_booking();

-- Also add provider_reply column for future use
ALTER TABLE rms_reviews ADD COLUMN IF NOT EXISTS provider_reply text;
ALTER TABLE rms_reviews ADD COLUMN IF NOT EXISTS is_featured boolean DEFAULT false;
