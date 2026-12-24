export interface ResumeAnalysis {
  id: string;
  fileName: string;
  atsScore: number;
  skillsDetected: string[];
  skillsMissing: string[];
  educationScore: number;
  experienceScore: number;
  formattingScore: number;
  keywordsScore: number;
  aiWrittenProbability: number;
  jobMatchPercentage: number;
  recommendations: string[];
  resumeField?: string;
  jobKeywordsMissing?: string[];
  parsedText?: string;
  analysisData?: Record<string, unknown>;
}

export interface ScoreBreakdown {
  label: string;
  score: number;
  color: string;
  description: string;
}

export interface SkillCategory {
  name: string;
  skills: string[];
  matchPercentage: number;
}

export type AnalysisStatus = 'idle' | 'uploading' | 'parsing' | 'analyzing' | 'completed' | 'error';
