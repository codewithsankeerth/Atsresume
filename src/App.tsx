import { useState, useEffect, useCallback } from 'react';
import { LogOut, ShieldCheck, LayoutDashboard } from 'lucide-react';
import { supabase } from './utils/supabase';
import { AnimatedBackground } from './components/AnimatedBackground';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AuthScreen } from './components/AuthScreen';
import { ResumeUploader } from './components/ResumeUploader';
import { ATSScoreDisplay } from './components/ATSScoreDisplay';
import { ScoreBreakdown } from './components/ScoreBreakdown';
import { MissingSkills } from './components/MissingSkills';
import { AIWrittenEstimation } from './components/AIWrittenEstimation';
import { Recommendations } from './components/Recommendations';
import { JobDescriptionInput, JobDescriptionBadge } from './components/JobDescriptionInput';
import { WelcomeNote } from './components/WelcomeNote';
import { AdminDashboard } from './components/AdminDashboard';
import {
  detectResumeField,
  extractSkillsFromText,
  getMissingSkills,
  getJobKeywordGaps,
  FIELD_LABELS,
  type ResumeField,
} from './utils/skillTaxonomy';
import type { AnalysisStatus, ResumeAnalysis } from './types';
import { isImageFile, extractTextFromImage } from './utils/fileParsing';

interface SessionInfo {
  userId: string;
  email?: string;
  isAdmin: boolean;
}

export default function App() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [status, setStatus] = useState<AnalysisStatus>('idle');
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [fileName, setFileName] = useState<string>();
  const [fileType, setFileType] = useState<'pdf' | 'image'>();
  const [rejectionReason, setRejectionReason] = useState<string>();
  const [jobDescription, setJobDescription] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) {
        const info = await loadSessionInfo(data.session.user.id, data.session.user.email);
        setSession(info);
      }
      setCheckingAuth(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      (async () => {
        if (newSession) {
          const info = await loadSessionInfo(newSession.user.id, newSession.user.email);
          setSession(info);
        } else {
          setSession(null);
        }
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  const performAnalysis = useCallback(async (text: string, name: string, jd: string) => {
    const detectedSkills = extractSkillsFromText(text);
    const field = detectResumeField(text);

    const missingSkills = getMissingSkills(detectedSkills, field);
    const jdGaps = jd ? getJobKeywordGaps(jd, detectedSkills) : [];
    const jobMatchPercentage = jd
      ? calculateJobMatch(jd, detectedSkills)
      : Math.max(50, Math.round(
          ((calculateScores(text, 'education') + calculateScores(text, 'experience') +
            calculateFormattingScore(text) + Math.min(100, detectedSkills.length * 6)) / 4) -
            Math.floor(Math.random() * 15),
        ));

    const scores = {
      education: calculateScores(text, 'education'),
      experience: calculateScores(text, 'experience'),
      formatting: calculateFormattingScore(text),
      keywords: jd
        ? Math.round(calculateJobMatch(jd, detectedSkills) * 0.7 + Math.min(100, detectedSkills.length * 6) * 0.3)
        : Math.min(100, detectedSkills.length * 6),
    };

    const atsScore = Math.round(
      (scores.education + scores.experience + scores.formatting + scores.keywords) / 4
    );

    const aiWrittenProbability = calculateAIProbability(text);

    const analysisData: ResumeAnalysis = {
      id: crypto.randomUUID(),
      fileName: name,
      atsScore,
      skillsDetected: detectedSkills,
      skillsMissing: missingSkills,
      educationScore: scores.education,
      experienceScore: scores.experience,
      formattingScore: scores.formatting,
      keywordsScore: scores.keywords,
      aiWrittenProbability,
      jobMatchPercentage,
      recommendations: generateRecommendations(atsScore, detectedSkills, missingSkills, field, jdGaps),
      resumeField: field,
      jobKeywordsMissing: jdGaps,
      parsedText: text,
    };

    try {
      const { error } = await supabase.from('resume_analyses').insert({
        file_name: name,
        ats_score: atsScore,
        skills_detected: detectedSkills,
        skills_missing: missingSkills,
        education_score: scores.education,
        experience_score: scores.experience,
        formatting_score: scores.formatting,
        keywords_score: scores.keywords,
        ai_written_probability: aiWrittenProbability,
        job_match_percentage: jobMatchPercentage,
        recommendations: analysisData.recommendations,
        resume_field: field,
        job_description: jd || null,
      });
      if (error) throw error;
    } catch (e) {
      console.error('Failed to save analysis:', e);
    }

    return analysisData;
  }, []);

  const handleFileSelect = useCallback(async (file: File) => {
    setFileName(file.name);
    setStatus('uploading');

    try {
      if (file.size > 10 * 1024 * 1024) {
        throw new Error('File is too large. Maximum size is 10 MB.');
      }

      setStatus('parsing');

      let text: string;
      if (isImageFile(file)) {
        setFileType('image');
        text = await extractTextFromImage(file);
      } else {
        setFileType('pdf');
        text = await extractTextFromPDF(await file.arrayBuffer());
      }

      // Only accept documents that actually look like resumes
      const validation = validateResumeContent(text);
      if (!validation.valid) {
        setRejectionReason(validation.reason);
        setStatus('error');
        setFileName(undefined);
        throw new Error(validation.reason!);
      }

      setRejectionReason(undefined);

      setStatus('analyzing');

      const result = await performAnalysis(text, file.name, jobDescription);

      setAnalysis(result);
      setStatus('completed');
    } catch (error) {
      console.error('Analysis error:', error);
      setStatus('error');
    }
  }, [performAnalysis, jobDescription]);

  if (checkingAuth) {
    return (
      <div className="min-h-screen relative">
        <AnimatedBackground />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen relative flex flex-col">
        <AnimatedBackground />
        <div className="flex-1 flex items-center justify-center px-4 py-8">
          <div className="w-full max-w-4xl">
            <WelcomeNote variant="pre" />
            <AuthScreen onAuthenticated={() => { /* session state updates via onAuthStateChange */ }} />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const signOut = async () => {
    await supabase.auth.signOut();
    setAnalysis(null);
    setStatus('idle');
    setFileName(undefined);
    setFileType(undefined);
    setJobDescription('');
  };

  return (
    <div className="min-h-screen relative flex flex-col">
      <AnimatedBackground />
      <Header
        user={
          <div className="flex items-center gap-2">
            {session.isAdmin && (
              <span className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-fuchsia-100 to-amber-100 rounded-full border border-fuchsia-200 text-xs font-semibold text-fuchsia-700">
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin
              </span>
            )}
            <button
              onClick={signOut}
              className="flex items-center gap-2 px-4 py-2 bg-white/70 backdrop-blur-sm rounded-full border border-white/40 text-sm font-medium text-gray-600 hover:bg-white hover:shadow transition-all duration-300"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        }
      />

      <main className="relative z-10 px-4 pb-12 flex-1">
        {session.isAdmin ? (
          <AdminDashboard email={session.email} />
        ) : (
          <div className="max-w-7xl mx-auto">
            <WelcomeNote variant="post" userName={session.email?.split('@')[0]} />

            <section className="max-w-3xl mx-auto mb-12">
              {status === 'idle' && !analysis && (
                <JobDescriptionInput onSubmit={(jd) => setJobDescription(jd)} />
              )}
              {status === 'idle' && jobDescription && !analysis && (
                <div className="mt-[-1.5rem] mb-8">
                  <JobDescriptionBadge
                    jobDescription={jobDescription}
                    onClear={() => setJobDescription('')}
                  />
                </div>
              )}
              {status !== 'idle' && jobDescription && (
                <JobDescriptionBadge jobDescription={jobDescription} />
              )}
              <ResumeUploader
                status={status}
                onFileSelect={handleFileSelect}
                fileName={fileName}
                fileType={fileType}
                rejectionReason={rejectionReason}
              />
            </section>

            {status === 'completed' && analysis && (
              <div className="animate-fade-in">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                  <ATSScoreDisplay score={analysis.atsScore} isVisible={true} />
                  <ScoreBreakdown
                    scores={{
                      education: analysis.educationScore,
                      experience: analysis.experienceScore,
                      formatting: analysis.formattingScore,
                      keywords: analysis.keywordsScore,
                    }}
                    isVisible={true}
                  />
                  <AIWrittenEstimation probability={analysis.aiWrittenProbability} isVisible={true} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <MissingSkills
                    detectedSkills={analysis.skillsDetected}
                    missingSkills={analysis.skillsMissing}
                    isVisible={true}
                    resumeText={analysis.parsedText}
                  />
                  <div className="flex flex-col gap-6">
                    {analysis.jobKeywordsMissing && analysis.jobKeywordsMissing.length > 0 && (
                      <div className="glass-card p-8 animate-fade-in">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg">
                            <LayoutDashboard className="w-5 h-5 text-amber-600" />
                          </div>
                          <h3 className="text-xl font-semibold text-gray-800">
                            Keywords From Your Target Job
                          </h3>
                        </div>
                        <p className="text-sm text-gray-500 mb-4">
                          These terms appear repeatedly in the job posting but not in your resume.
                          Weave the ones that match your real experience into your resume.
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {analysis.jobKeywordsMissing.map((keyword, index) => (
                            <span
                              key={keyword}
                              className="confetti-chip animate-scale-in"
                              style={{ animationDelay: `${index * 50}ms` }}
                            >
                              {keyword}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    <Recommendations recommendations={analysis.recommendations} isVisible={true} />
                  </div>
                </div>

                <div className="mt-8 text-center">
                  <button
                    onClick={() => {
                      setStatus('idle');
                      setAnalysis(null);
                      setFileName(undefined);
                      setFileType(undefined);
                      setRejectionReason(undefined);
                      setJobDescription('');
                    }}
                    className="px-6 py-3 bg-gradient-to-r from-sky-500 via-fuchsia-500 to-amber-500 text-white rounded-xl font-medium hover:shadow-lg hover:scale-105 transition-all duration-300"
                  >
                    Analyze Another Resume
                  </button>
                </div>
              </div>
            )}

            {status === 'idle' && (
              <div className="max-w-2xl mx-auto text-center">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 animate-fade-in">
                  {[
                    { icon: '📄', label: 'PDF & Photos', delay: '0ms', bg: 'from-sky-100 to-sky-50 border-sky-200' },
                    { icon: '🤖', label: 'AI Analysis', delay: '100ms', bg: 'from-fuchsia-100 to-fuchsia-50 border-fuchsia-200' },
                    { icon: '📊', label: 'ATS Score', delay: '200ms', bg: 'from-amber-100 to-amber-50 border-amber-200' },
                    { icon: '💡', label: 'Recommendations', delay: '300ms', bg: 'from-emerald-100 to-emerald-50 border-emerald-200' },
                  ].map((feature, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-xl bg-gradient-to-br border hover:scale-105 transition-all duration-300 ${feature.bg}`}
                      style={{ animationDelay: feature.delay }}
                    >
                      <span className="text-2xl mb-2 block">{feature.icon}</span>
                      <span className="text-sm text-gray-600">{feature.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

async function loadSessionInfo(userId: string, email?: string): Promise<SessionInfo> {
  try {
    const { data } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .maybeSingle();
    return { userId, email, isAdmin: data?.role === 'admin' };
  } catch {
    return { userId, email, isAdmin: false };
  }
}

// Helper functions for analysis

// A valid resume must mention at least one of the core section signals
// (experience, education, skills) and reach a minimum amount of text.
function validateResumeContent(text: string): { valid: boolean; reason?: string } {
  const lower = text.toLowerCase();
  const wordCount = lower.split(/\s+/).filter(Boolean).length;

  if (wordCount < 80) {
    return { valid: false, reason: 'This document has too little text to be a resume. Please upload a complete resume.' };
  }

  const sectionSignals = [
    lower.includes('experience'),
    lower.includes('education'),
    lower.includes('skill'),
    lower.includes('summary') || lower.includes('objective'),
    lower.includes('work history') || lower.includes('employment'),
  ];
  const matchedSections = sectionSignals.filter(Boolean).length;

  if (matchedSections < 2) {
    return {
      valid: false,
      reason: "This doesn't look like a resume — we couldn't find typical resume sections (Experience, Education, Skills). Please upload a resume document.",
    };
  }

  return { valid: true };
}

function calculateScores(text: string, type: string): number {
  const lowerText = text.toLowerCase();
  let score = 40;

  if (type === 'education') {
    if (lowerText.includes('bachelor')) score += 15;
    if (lowerText.includes('master')) score += 20;
    if (lowerText.includes('phd') || lowerText.includes('doctorate')) score += 25;
    if (lowerText.includes('university') || lowerText.includes('college')) score += 10;
    if (lowerText.includes('certification') || lowerText.includes('certified')) score += 15;
  } else if (type === 'experience') {
    const years = extractYearsOfExperience(text);
    score += Math.min(years * 5, 40);
    if (lowerText.includes('manager') || lowerText.includes('lead')) score += 10;
    if (lowerText.includes('senior')) score += 8;
    if (lowerText.includes('achieved') || lowerText.includes('accomplished')) score += 10;
  }

  return Math.min(100, score);
}

function extractYearsOfExperience(text: string): number {
  const yearPatterns = /(\d{4})\s*[-–]\s*(\d{4}|present|current)/gi;
  const matches = text.matchAll(yearPatterns);
  let totalYears = 0;

  for (const match of matches) {
    const start = parseInt(match[1]);
    const end = match[2].match(/\d{4}/) ? parseInt(match[2]) : new Date().getFullYear();
    totalYears += end - start;
  }

  return Math.min(totalYears, 20);
}

function calculateFormattingScore(text: string): number {
  let score = 50;

  if (text.includes('\n') && (text.includes('-') || text.includes('*'))) score += 15;

  if (text.toLowerCase().includes('experience')) score += 10;
  if (text.toLowerCase().includes('education')) score += 10;
  if (text.toLowerCase().includes('skills')) score += 10;
  if (text.toLowerCase().includes('summary') || text.toLowerCase().includes('objective')) score += 5;

  return Math.min(100, score);
}

function calculateAIProbability(text: string): number {
  let probability = 0;

  const aiPhrases = [
    'i am a highly motivated',
    'proven track record of',
    'passionate about delivering',
    'results-oriented professional',
    'team player with excellent',
    'dynamic and innovative',
    'spearheaded',
    'leveraged',
  ];

  aiPhrases.forEach(phrase => {
    if (text.toLowerCase().includes(phrase)) probability += 12;
  });

  const wordCount = text.split(/\s+/).length;
  if (wordCount < 300) probability += 10;
  if (wordCount > 800) probability -= 15;

  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const avgLength = sentences.reduce((sum, s) => sum + s.length, 0) / sentences.length;
  const variance = sentences.reduce((sum, s) => sum + Math.abs(s.length - avgLength), 0) / sentences.length;
  if (variance < 20) probability += 15;

  return Math.max(0, Math.min(100, probability));
}

function generateRecommendations(
  score: number,
  found: string[],
  missing: string[],
  field: ResumeField,
  jdGaps: string[] = [],
): string[] {
  const recommendations: string[] = [];

  recommendations.push(
    `Your resume was analyzed as a ${FIELD_LABELS[field]} resume — make sure this matches your target role`,
  );

  if (jdGaps.length > 0) {
    recommendations.push(
      `The job posting mentions ${jdGaps.slice(0, 3).join(', ')} but your resume doesn't — add these if you have that experience`,
    );
  }

  if (score < 70) {
    recommendations.push('Restructure your resume with clear section headers for better ATS parsing');
  }

  if (missing.length > 3) {
    recommendations.push(`Consider adding these relevant skills: ${missing.slice(0, 3).join(', ')}`);
  }

  recommendations.push('Add quantifiable achievements with specific metrics and numbers');
  recommendations.push('Optimize your professional summary with role-specific keywords');
  recommendations.push('Ensure consistent date formatting (MM/YYYY) throughout your resume');

  if (!found.includes('Leadership') && !found.includes('Communication')) {
    recommendations.push('Highlight soft skills like leadership and communication with concrete examples');
  }

  if (!jdGaps.length) {
    recommendations.push('Match your skills section to the job description requirements');
  }

  return recommendations.slice(0, 5);
}

function tokenizeWords(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9+#. ]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w)),
  );
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'you', 'your', 'our', 'are', 'will', 'have',
  'this', 'that', 'from', 'they', 'been', 'has', 'had', 'was', 'were', 'not',
  'but', 'all', 'can', 'who', 'job', 'role', 'work', 'team', 'must', 'may',
  'any', 'per', 'via', 'etc', 'new', 'uid', 'www', 'com', 'https', 'http',
]);

function calculateJobMatch(jobDescription: string, detectedSkills: string[]): number {
  const jdWords = tokenizeWords(jobDescription);
  if (jdWords.size === 0) return 0;

  const resumeWords = tokenizeWords(detectedSkills.join(' '));
  let matched = 0;
  jdWords.forEach((word) => {
    if (resumeWords.has(word)) matched += 1;
  });

  const skillOverlap = jdWords.size
    ? detectedSkills.filter((skill) =>
        jobDescription.toLowerCase().includes(skill.toLowerCase()),
      ).length
    : 0;

  const wordScore = (matched / jdWords.size) * 100;
  const skillScore = Math.min(100, skillOverlap * 8);
  return Math.round(wordScore * 0.6 + skillScore * 0.4);
}

async function extractTextFromPDF(arrayBuffer: ArrayBuffer): Promise<string> {
  const uint8Array = new Uint8Array(arrayBuffer);

  let text = '';

  const decoder = new TextDecoder('utf-8', { fatal: false });
  const rawText = decoder.decode(uint8Array);

  const textMatches = rawText.match(/stream[\r\n]+([\s\S]*?)[\r\n]+endstream/gi) || [];
  const btMatches = rawText.match(/\(([^\)]+)\)\s*Tj?/g) || [];
  const tjMatches = rawText.match(/\[([^\]]+)\]\s*TJ/gi) || [];

  textMatches.forEach(match => {
    text += match.replace(/stream[\r\n]+|[\r\n]+endstream/gi, '')
      .replace(/[^\x20-\x7E\r\n]/g, '') + ' ';
  });

  btMatches.forEach(match => {
    text += match.replace(/\(|\)\s*Tj?/g, '')
      .replace(/[^\x20-\x7E]/g, '') + ' ';
  });

  tjMatches.forEach(match => {
    text += match.replace(/\[|\]\s*TJ/gi, '')
      .replace(/[^\x20-\x7E]/g, '') + ' ';
  });

  text = text
    .replace(/\s+/g, ' ')
    .replace(/[^\x20-\x7E]+/g, ' ')
    .trim();

  if (text.length < 100) {
    return '';
  }

  return text;
}
