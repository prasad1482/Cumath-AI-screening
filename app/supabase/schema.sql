-- ================================================================
-- CUEMATH AI TUTOR SCREENER — SUPABASE SCHEMA (v2)
-- Run this entire file in: Supabase Dashboard → SQL Editor → New Query
-- ================================================================

-- Candidates table
CREATE TABLE IF NOT EXISTS candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Interview sessions
CREATE TABLE IF NOT EXISTS interviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'in_progress', -- 'in_progress' | 'completed' | 'abandoned'
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  duration_seconds INT
);

-- Every conversational turn
CREATE TABLE IF NOT EXISTS conversation_turns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id UUID REFERENCES interviews(id) ON DELETE CASCADE,
  speaker TEXT NOT NULL,  -- 'ai' | 'candidate'
  content TEXT NOT NULL,
  turn_index INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Final structured assessments
CREATE TABLE IF NOT EXISTS assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id UUID REFERENCES interviews(id) ON DELETE CASCADE,
  communication_clarity INT CHECK (communication_clarity BETWEEN 1 AND 5),
  patience_empathy INT CHECK (patience_empathy BETWEEN 1 AND 5),
  ability_to_simplify INT CHECK (ability_to_simplify BETWEEN 1 AND 5),
  warmth_encouragement INT CHECK (warmth_encouragement BETWEEN 1 AND 5),
  english_fluency INT CHECK (english_fluency BETWEEN 1 AND 5),
  overall_score NUMERIC(3,1),
  recommendation TEXT, -- 'Strong Yes' | 'Yes' | 'Maybe' | 'No'
  strengths TEXT,
  concerns TEXT,
  summary TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================================
-- NEW IN v2: Passkeys table — one-time interview access codes
-- ================================================================
CREATE TABLE IF NOT EXISTS passkeys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,           -- e.g. "ARIA-X7K2MP"
  candidate_name TEXT NOT NULL,
  candidate_email TEXT NOT NULL,
  created_by TEXT DEFAULT 'admin',
  used BOOLEAN DEFAULT false,
  used_at TIMESTAMPTZ,
  interview_id UUID REFERENCES interviews(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_turns ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE passkeys ENABLE ROW LEVEL SECURITY;

-- Allow service role full access (used by server-side API routes)
CREATE POLICY "Service role full access candidates"
  ON candidates FOR ALL USING (true);
CREATE POLICY "Service role full access interviews"
  ON interviews FOR ALL USING (true);
CREATE POLICY "Service role full access turns"
  ON conversation_turns FOR ALL USING (true);
CREATE POLICY "Service role full access assessments"
  ON assessments FOR ALL USING (true);
CREATE POLICY "Service role full access passkeys"
  ON passkeys FOR ALL USING (true);
