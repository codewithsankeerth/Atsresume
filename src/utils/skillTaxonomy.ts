export type ResumeField =
  | 'technical'
  | 'business'
  | 'healthcare'
  | 'creative'
  | 'education'
  | 'finance'
  | 'general';

export const FIELD_LABELS: Record<ResumeField, string> = {
  technical: 'Technical / Engineering',
  business: 'Business / Management',
  healthcare: 'Healthcare',
  creative: 'Creative / Marketing',
  education: 'Education',
  finance: 'Finance / Accounting',
  general: 'General',
};

const FIELD_SKILLS: Record<ResumeField, string[]> = {
  technical: [
    'JavaScript', 'TypeScript', 'React', 'Angular', 'Vue', 'Node.js', 'Python',
    'Java', 'C++', 'Go', 'Rust', 'SQL', 'MongoDB', 'PostgreSQL', 'AWS', 'Azure',
    'GCP', 'Docker', 'Kubernetes', 'Jenkins', 'Git', 'Jira', 'Agile', 'Scrum',
    'DevOps', 'CI/CD', 'REST API', 'GraphQL', 'HTML', 'CSS', 'Tailwind', 'Sass',
    'Webpack', 'Jest', 'Machine Learning', 'TensorFlow', 'PyTorch',
  ],
  business: [
    'Project Management', 'Excel', 'PowerPoint', 'Salesforce', 'CRM', 'Budgeting',
    'Forecasting', 'Negotiation', 'Marketing', 'Sales', 'Customer Service',
    'Operations', 'Supply Chain', 'Human Resources', 'Recruiting', 'Training',
    'KPI', 'Risk Management', 'Strategic Planning', 'Stakeholder Management',
  ],
  healthcare: [
    'Patient Care', 'Clinical Documentation', 'HIPAA', 'Medical Terminology',
    'EMR', 'EHR', 'Phlebotomy', 'CPR Certified', 'Medication Administration',
    'Vital Signs', 'Infection Control', 'Care Coordination', 'Medical Coding',
    'Telehealth',
  ],
  creative: [
    'SEO', 'Content Writing', 'Copywriting', 'Social Media', 'Adobe Photoshop',
    'Adobe Illustrator', 'Figma', 'Canva', 'Branding', 'Video Editing',
    'Photography', 'UX/UI', 'Campaign Management', 'Email Marketing',
    'Google Analytics',
  ],
  education: [
    'Lesson Planning', 'Curriculum Development', 'Classroom Management',
    'Student Assessment', 'Tutoring', 'Mentoring', 'Instructional Design',
    'E-Learning', 'Academic Advising', 'Special Education', 'ESL',
  ],
  finance: [
    'Accounting', 'QuickBooks', 'Financial Analysis', 'Auditing',
    'Financial Reporting', 'Tax Preparation', 'Reconciliation',
    'Budget Management', 'Payroll', 'SAP', 'Oracle',
  ],
  general: [],
};

const SOFT_SKILLS = [
  'Leadership', 'Communication', 'Teamwork', 'Problem-Solving',
  'Time Management', 'Data Analysis', 'Critical Thinking', 'Adaptability',
  'Public Speaking',
];

export const ALL_FIELDS: ResumeField[] = [
  'technical', 'business', 'healthcare', 'creative', 'education', 'finance',
];

const ALL_SKILLS: string[] = [
  ...ALL_FIELDS.flatMap((f) => FIELD_SKILLS[f]),
  ...SOFT_SKILLS,
];

const fieldKeywords: Record<ResumeField, string[]> = {
  general: [],
  technical: [
    'software', 'developer', 'engineer', 'programming', 'code', 'database',
    'backend', 'frontend', 'full stack', 'server', 'cloud', 'api', 'github',
    'computer science', 'sprint', 'architecture', 'debug', 'algorithm',
  ],
  business: [
    'management', 'manager', 'operations', 'sales', 'marketing strategy',
    'revenue', 'clients', 'business development', 'executive', 'adminis',
    'consultant', 'entrepreneur', 'procurement', 'logistics',
  ],
  healthcare: [
    'patient', 'hospital', 'clinic', 'nurse', 'nursing', 'medical', 'health',
    'physician', 'clinical', 'therapy', 'pharmacy', 'dentist', 'caregiver',
    'diagnosis', 'treatment',
  ],
  creative: [
    'design', 'designer', 'content', 'creative', 'brand', 'portfolio',
    'campaign', 'social media', 'photograph', 'video', 'editor', 'writer',
    'copywriting', 'advertis',
  ],
  education: [
    'teacher', 'teaching', 'student', 'classroom', 'school', 'curriculum',
    'lesson', 'academic', 'education', 'principal', 'tutor', 'training',
  ],
  finance: [
    'accounting', 'accountant', 'financial', 'finance', 'audit', 'tax',
    'bookkeeping', 'budget', 'investment', 'banking', 'payroll', 'invoice',
  ],
};

export function detectResumeField(text: string): ResumeField {
  const lower = text.toLowerCase();
  let bestField: ResumeField = 'general';
  let bestScore = 0;

  for (const field of ALL_FIELDS) {
    const keywordScore = fieldKeywords[field].reduce(
      (sum, kw) => (lower.includes(kw) ? sum + 2 : sum),
      0,
    );
    const skillScore = FIELD_SKILLS[field].reduce(
      (sum, skill) => (lower.includes(skill.toLowerCase()) ? sum + 1 : sum),
      0,
    );
    const score = keywordScore + skillScore;
    if (score > bestScore) {
      bestScore = score;
      bestField = field;
    }
  }

  return bestField;
}

export function extractSkillsFromText(text: string): string[] {
  const lower = text.toLowerCase();
  const found = ALL_SKILLS.filter((skill) =>
    lower.includes(skill.toLowerCase()),
  );
  return [...new Set(found)];
}

export function getFieldSkills(field: ResumeField): string[] {
  return [...FIELD_SKILLS[field], ...SOFT_SKILLS];
}

export function getMissingSkills(
  detected: string[],
  field: ResumeField,
): string[] {
  const expected = getFieldSkills(field);
  return expected
    .filter((skill) => !detected.includes(skill))
    .slice(0, 5);
}

const GENERIC_WORDS = new Set([
  'the', 'and', 'for', 'with', 'you', 'your', 'our', 'are', 'will', 'have',
  'this', 'that', 'from', 'they', 'been', 'has', 'had', 'was', 'were', 'not',
  'but', 'all', 'can', 'who', 'job', 'role', 'work', 'team', 'must', 'may',
  'any', 'per', 'via', 'etc', 'new', 'uid', 'www', 'com', 'https', 'http',
  'experience', 'years', 'ability', 'skills', 'knowledge', 'including',
  'preferred', 'required', 'responsibilities', 'qualifications', 'strong',
  'plus', 'other', 'using', 'across', 'within', 'their', 'them', 'well',
]);

export function getJobKeywordGaps(
  jobDescription: string,
  detectedSkills: string[],
): string[] {
  const lowerSkills = detectedSkills.map((s) => s.toLowerCase());
  const words = jobDescription
    .toLowerCase()
    .replace(/[^a-z0-9+#. ]/g, ' ')
    .split(/\s+/)
    .filter(
      (w) =>
        w.length > 3 &&
        !GENERIC_WORDS.has(w) &&
        !lowerSkills.some((skill) => skill.includes(w) || w.includes(skill)),
    );

  const counts = new Map<string, number>();
  words.forEach((w) => counts.set(w, (counts.get(w) ?? 0) + 1));

  return [...counts.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word]) => word);
}
