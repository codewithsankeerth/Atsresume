import { useEffect, useState } from 'react';
import { FileText, Briefcase, Layout, Search } from 'lucide-react';
import type { ScoreBreakdown as IScoreBreakdown } from '../types';

interface ScoreBreakdownProps {
  scores: {
    education: number;
    experience: number;
    formatting: number;
    keywords: number;
  };
  isVisible: boolean;
}

export function ScoreBreakdown({ scores, isVisible }: ScoreBreakdownProps) {
  const [animatedScores, setAnimatedScores] = useState({
    education: 0,
    experience: 0,
    formatting: 0,
    keywords: 0,
  });

  useEffect(() => {
    if (isVisible) {
      const duration = 1200;
      const steps = 50;

      Object.entries(scores).forEach(([key, targetScore], index) => {
        const increment = targetScore / steps;
        let current = 0;

        setTimeout(() => {
          const timer = setInterval(() => {
            current += increment;
            if (current >= targetScore) {
              setAnimatedScores(prev => ({ ...prev, [key]: targetScore }));
              clearInterval(timer);
            } else {
              setAnimatedScores(prev => ({ ...prev, [key]: Math.round(current) }));
            }
          }, duration / steps);
        }, index * 150);
      });
    }
  }, [scores, isVisible]);

  const scoreItems: IScoreBreakdown[] = [
    {
      label: 'Education',
      score: animatedScores.education,
      color: 'text-blue-500',
      description: 'Academic qualifications and certifications',
    },
    {
      label: 'Experience',
      score: animatedScores.experience,
      color: 'text-emerald-500',
      description: 'Work history and achievements',
    },
    {
      label: 'Formatting',
      score: animatedScores.formatting,
      color: 'text-purple-500',
      description: 'Resume layout and readability',
    },
    {
      label: 'Keywords',
      score: animatedScores.keywords,
      color: 'text-amber-500',
      description: 'Industry-relevant terminology',
    },
  ];

  const getIcon = (label: string) => {
    switch (label) {
      case 'Education':
        return <FileText className="w-5 h-5" />;
      case 'Experience':
        return <Briefcase className="w-5 h-5" />;
      case 'Formatting':
        return <Layout className="w-5 h-5" />;
      case 'Keywords':
        return <Search className="w-5 h-5" />;
      default:
        return null;
    }
  };

  const getScoreColor = (score: number): string => {
    if (score >= 80) return 'from-accent-500 to-emerald-400';
    if (score >= 60) return 'from-yellow-500 to-amber-400';
    return 'from-red-500 to-rose-400';
  };

  return (
    <div className={`glass-card p-8 transition-all duration-1000 delay-100 ${
      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
    }`}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-800">Score Breakdown</h3>
        <span className="text-sm text-gray-500">Detailed Analysis</span>
      </div>

      <div className="space-y-6">
        {scoreItems.map((item, index) => (
          <div
            key={item.label}
            className="group"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-gray-100 ${item.color} group-hover:scale-110 transition-transform`}>
                  {getIcon(item.label)}
                </div>
                <div>
                  <p className="font-medium text-gray-800">{item.label}</p>
                  <p className="text-xs text-gray-500">{item.description}</p>
                </div>
              </div>
              <span className={`text-2xl font-bold bg-gradient-to-r ${getScoreColor(item.score)} bg-clip-text text-transparent`}>
                {item.score}
              </span>
            </div>

            <div className="h-3 rounded-full bg-gray-100 overflow-hidden">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${getScoreColor(item.score)} transition-all duration-1000 ease-out`}
                style={{ width: `${item.score}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Overall Assessment */}
      <div className="mt-8 p-4 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200">
        <div className="flex items-start gap-3">
          <div className="w-20 h-20 flex-shrink-0 rounded-xl bg-gradient-to-br from-primary-100 to-accent-100 flex items-center justify-center">
            <span className="text-2xl font-bold gradient-text">
              {Math.round((scores.education + scores.experience + scores.formatting + scores.keywords) / 4)}
            </span>
          </div>
          <div>
            <p className="font-semibold text-gray-800">Overall Assessment</p>
            <p className="text-sm text-gray-600 mt-1">
              Your resume shows strong potential with room for optimization in certain areas.
              Focus on improving sections with lower scores for better ATS performance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
