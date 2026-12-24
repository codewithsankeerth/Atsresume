import { useEffect, useState } from 'react';
import { TrendingUp } from 'lucide-react';

interface ATSScoreDisplayProps {
  score: number;
  isVisible: boolean;
}

export function ATSScoreDisplay({ score, isVisible }: ATSScoreDisplayProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const [progress, setProgress] = useState('283');

  useEffect(() => {
    if (isVisible) {
      const duration = 1500;
      const steps = 60;
      const increment = score / steps;
      let current = 0;

      const timer = setInterval(() => {
        current += increment;
        if (current >= score) {
          setAnimatedScore(score);
          clearInterval(timer);
        } else {
          setAnimatedScore(Math.round(current));
        }
      }, duration / steps);

      // Animate the SVG progress
      const circumference = 283;
      const targetProgress = circumference - (score / 100) * circumference;
      setProgress(targetProgress.toString());

      return () => clearInterval(timer);
    }
  }, [score, isVisible]);

  const getScoreColor = (s: number) => {
    if (s >= 80) return 'from-accent-500 to-emerald-400';
    if (s >= 60) return 'from-yellow-500 to-amber-400';
    return 'from-red-500 to-rose-400';
  };

  const getScoreLabel = (s: number) => {
    if (s >= 80) return 'Excellent';
    if (s >= 60) return 'Good';
    if (s >= 40) return 'Fair';
    return 'Needs Improvement';
  };

  return (
    <div className={`glass-card p-8 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-gradient-to-br from-primary-100 to-accent-100 rounded-lg">
          <TrendingUp className="w-5 h-5 text-primary-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-800">ATS Score</h3>
      </div>

      <div className="relative flex items-center justify-center">
        <svg className="w-48 h-48 score-ring" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="8"
          />
          {/* Progress circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="url(#scoreGradient)"
            strokeWidth="8"
            strokeLinecap="round"
            className="score-ring-progress"
            style={{ strokeDashoffset: progress }}
          />
          {/* Gradient definition */}
          <defs>
            <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0ea5e9" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
        </svg>

        {/* Score text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-5xl font-bold bg-gradient-to-r ${getScoreColor(score)} bg-clip-text text-transparent`}>
            {animatedScore}
          </span>
          <span className="text-sm text-gray-500 mt-1">out of 100</span>
        </div>

        {/* Glow effect */}
        <div
          className={`absolute inset-0 rounded-full opacity-30 blur-xl animate-glow ${
            score >= 80 ? 'bg-accent-500' : score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
          }`}
        />
      </div>

      <div className="mt-6 text-center">
        <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
          score >= 80
            ? 'bg-accent-100 text-accent-700'
            : score >= 60
            ? 'bg-yellow-100 text-yellow-700'
            : 'bg-red-100 text-red-700'
        }`}>
          {getScoreLabel(score)}
        </span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 text-center text-sm">
        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-gray-500">Ranking</p>
          <p className="font-semibold text-gray-800">Top {100 - score}%</p>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-gray-500">Confidence</p>
          <p className="font-semibold text-gray-800">{Math.min(95, 70 + score * 0.25)}%</p>
        </div>
      </div>
    </div>
  );
}
