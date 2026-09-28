-- 0004: profile identity fields (CEO directive A4, 2026-09-28).
-- age/gender/birthdate are optional by design: Google prefill lands the name;
-- everything else starts empty and the user fills it inline or in settings.
ALTER TABLE profiles ADD COLUMN age INTEGER;
ALTER TABLE profiles ADD COLUMN gender TEXT;
ALTER TABLE profiles ADD COLUMN birthdate TEXT; -- ISO YYYY-MM-DD or NULL
