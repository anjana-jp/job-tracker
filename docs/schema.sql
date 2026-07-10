-- Table 1: Companies to monitor
CREATE TABLE companies (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  career_url TEXT NOT NULL,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table 2: Jobs found
CREATE TABLE jobs (
  id BIGSERIAL PRIMARY KEY,
  company_name TEXT NOT NULL,
  job_title TEXT NOT NULL,
  job_url TEXT NOT NULL,
  city TEXT,
  country TEXT DEFAULT 'Sweden',
  match_level TEXT CHECK (match_level IN ('strong', 'partial')),
  matched_skills TEXT,
  status TEXT DEFAULT 'not_applied' CHECK (status IN (
    'not_applied',
    'applied',
    'skipped',
    'bookmarked',
    'interviewing',
    'offered',
    'rejected'
  )),
  posted_date DATE,
  applied_date DATE,
  notes TEXT,
  salary TEXT,
  job_type TEXT,
  remote TEXT,
  experience_required TEXT,
  found_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Auto update updated_at when row changes
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_companies_updated_at
  BEFORE UPDATE ON companies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_jobs_updated_at
  BEFORE UPDATE ON jobs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();