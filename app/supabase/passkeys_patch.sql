-- ================================================================
-- RUN THIS IN SUPABASE SQL EDITOR (v2 patch — passkeys table only)
-- Only needed if you already ran the original schema.sql
-- ================================================================

CREATE TABLE IF NOT EXISTS passkeys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  candidate_name TEXT NOT NULL,
  candidate_email TEXT NOT NULL,
  created_by TEXT DEFAULT 'admin',
  used BOOLEAN DEFAULT false,
  used_at TIMESTAMPTZ,
  interview_id UUID REFERENCES interviews(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE passkeys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access passkeys"
  ON passkeys FOR ALL USING (true);
