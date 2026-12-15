
-- Allow ios platform in storage (already allowed via octet-stream)
-- Seed iOS release record
INSERT INTO app_releases (version, platform, file_path, file_size_bytes, release_notes, is_latest, downloads)
VALUES (
  '1.0.0',
  'ios',
  'ios/360jobai-v1.0.0.ipa',
  0,
  'First official iOS release — AI job matching, resume builder, career coach, and freelance marketplace.',
  true,
  0
)
ON CONFLICT DO NOTHING;

SELECT id, version, platform, file_path, is_latest FROM app_releases ORDER BY platform;
