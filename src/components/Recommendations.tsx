import { Lightbulb, ChevronDown, Target } from 'lucide-react';
import { useState } from 'react';

interface RecommendationsProps {
  recommendations: string[];
  isVisible: boolean;
}

const TIPS: Record<string, string> = {
  'analyzed as a': 'We detect your field from the roles, skills, and keywords in your resume. If this is wrong, your resume may be sending mixed signals — sharpen your headline and summary toward the role you actually want.',
  'job posting mentions': 'Recruiters and ATS software scan for the exact words in the posting. If you genuinely have this experience, name it the same way the job ad does — different wording can get you filtered out.',
  'Restructure your resume': 'Use clear section titles recruiters expect: Summary, Experience, Education, Skills. Keep one consistent font, use bullet points, and avoid tables or text boxes that confuse parsers.',
  'Consider adding these': 'Only add skills you can back up in an interview. Where possible, show them in context: "Used Salesforce to manage a 200-lead pipeline" beats listing it alone.',
  'quantifiable achievements': 'Turn duties into results with numbers: revenue, percentages, team sizes, time saved. "Improved response time by 30%" is far stronger than "responsible for support".',
  'Optimize your professional summary': 'Your summary is the first thing read. Lead with your role, years of experience, and one standout achievement — tailored to the job you are applying for.',
  'consistent date formatting': 'Pick one format like MM/YYYY and use it everywhere. Gaps and inconsistent dates raise red flags for both ATS software and human reviewers.',
  'soft skills': 'Soft skills land better when demonstrated. Instead of listing "leadership", describe the team you led and the outcome you delivered.',
  'Match your skills section': 'Reorder your skills so the ones most relevant to the job come first. Many ATS systems weight the top of the list more heavily.',
};

function tipFor(recommendation: string): string | undefined {
  const key = Object.keys(TIPS).find((k) => recommendation.includes(k));
  return key ? TIPS[key] : undefined;
}

export function Recommendations({ recommendations, isVisible }: RecommendationsProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const items = recommendations.length > 0 ? recommendations : [
    'Add more quantifiable achievements to your experience section',
    'Include relevant industry keywords throughout your resume',
    'Optimize your summary with role-specific language',
    'Ensure consistent date formatting across all sections',
  ];

  return (
    <div className={`glass-card p-8 transition-all duration-1000 delay-400 ${
      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
    }`}>
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-gradient-to-br from-yellow-100 to-amber-100 rounded-lg">
          <Lightbulb className="w-5 h-5 text-yellow-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-800">Recommendations</h3>
      </div>

      <div className="space-y-3">
        {items.map((recommendation, index) => {
          const tip = tipFor(recommendation);
          const isOpen = openIndex === index;
          return (
            <div
              key={index}
              className={`rounded-xl border transition-all duration-300 ${
                isOpen
                  ? 'bg-gradient-to-r from-primary-50 to-accent-50 border-primary-200 shadow-md'
                  : 'bg-gradient-to-r from-gray-50 to-white border-gray-100 hover:shadow-md hover:scale-[1.01]'
              }`}
            >
              <button
                onClick={() => tip && setOpenIndex(isOpen ? null : index)}
                className={`w-full flex items-start gap-4 p-4 text-left ${tip ? 'cursor-pointer' : 'cursor-default'}`}
                disabled={!tip}
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-semibold text-sm">
                  {index + 1}
                </div>
                <p className="text-gray-700 group-hover:text-gray-900 flex-grow">{recommendation}</p>
                {tip && (
                  <ChevronDown
                    className={`w-5 h-5 flex-shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180 text-primary-500' : 'text-gray-400'
                    }`}
                  />
                )}
              </button>
              {isOpen && tip && (
                <div className="px-4 pb-4 pl-16 animate-fade-in">
                  <p className="text-sm text-gray-600 leading-relaxed border-l-2 border-primary-300 pl-3">
                    {tip}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 p-4 rounded-xl bg-gradient-to-br from-primary-50 to-accent-50 border border-primary-100">
        <div className="flex items-start gap-3">
          <Target className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-primary-700">Priority Action</p>
            <p className="text-sm text-primary-600 mt-1">
              Start with the top 2 recommendations — click any suggestion to see exactly how to do it.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
