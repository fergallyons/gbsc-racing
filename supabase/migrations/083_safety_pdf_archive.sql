-- Safety Oversight PDF archive: a private Supabase Storage bucket holding
-- the exact PDF bytes rendered at the moment each race_day_safety row was
-- saved (netlify/functions/safety-pdf.js).
--
-- Deliberately a *second*, independent source of truth, not a cache of the
-- row: race_day_safety stores raw risk inputs only (wind_kts, sea_state,
-- etc.) and app.js derives Low/Medium/High from SAFETY_RISK_THRESHOLDS at
-- VIEW time, by design (082's own comment) — so a future threshold tweak
-- never strands an old row with a stale label on the live dashboard. That
-- is exactly right for a live view and exactly wrong for a document that
-- may end up in front of the Marine Casualty Investigation Board: it has
-- to keep showing what the RO actually saw and acted on that day, not a
-- reinterpretation under whatever thresholds happen to be live when
-- someone downloads it months or years later. So the PDF is rendered once
-- — at, or immediately after, save time — with that day's thresholds
-- baked into its literal bytes, uploaded here, and never regenerated or
-- overwritten: safety-pdf.js serves an already-archived object back
-- verbatim, forever, and only ever renders+uploads when one doesn't yet
-- exist for that id.
--
-- No anon policy, unlike race_day_safety itself (SELECT/INSERT true to
-- anon): only a service-role key can read or write this bucket —
-- SUPABASE_SERVICE_KEY_<SLUG>, already provisioned per club for
-- send-push.js (service_role bypasses RLS, so no storage.objects policy
-- is needed for it; the absence of any anon/authenticated policy is the
-- whole security boundary — default-deny). Nobody fetches Supabase
-- Storage directly; every request goes through the Netlify function.
INSERT INTO storage.buckets (id, name, public)
VALUES ('safety-records', 'safety-records', false)
ON CONFLICT (id) DO NOTHING;

INSERT INTO schema_migrations (filename) VALUES ('083_safety_pdf_archive.sql')
ON CONFLICT (filename) DO NOTHING;
