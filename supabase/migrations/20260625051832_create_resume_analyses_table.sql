-- Create resume_analyses table
CREATE TABLE resume_analyses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  file_name TEXT NOT NULL,
  file_content TEXT,
  parsed_text TEXT,
  ats_score INTEGER,
  skills_detected TEXT[] DEFAULT '{}',
  skills_missing TEXT[] DEFAULT '{}',
  education_score INTEGER,
  experience_score INTEGER,
  formatting_score INTEGER,
  keywords_score INTEGER,
  ai_written_probability DECIMAL(5,2),
  job_match_percentage DECIMAL(5,2),
  recommendations TEXT[] DEFAULT '{}',
  analysis_data JSONB DEFAULT '{}'
);

-- Enable RLS
ALTER TABLE resume_analyses ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (for demo purposes)
CREATE POLICY "select_resume_analyses" ON resume_analyses FOR SELECT
  TO public USING (true);
CREATE POLICY "insert_resume_analyses" ON resume_analyses FOR INSERT
  TO public WITH CHECK (true);
CREATE POLICY "update_resume_analyses" ON resume_analyses FOR UPDATE
  TO public USING (true) WITH CHECK (true);
CREATE POLICY "delete_resume_analyses" ON resume_analyses FOR DELETE
  TO public USING (true);
