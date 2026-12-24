import { useEffect, useState } from 'react';
import { Sparkles, AlertTriangle, CheckCircle, Wand2 } from 'lucide-react';

interface AIWrittenEstimationProps {
  probability: number;
  isVisible: boolean;
}

export function AIWrittenEstimation({ probability, isVisible }: AIWrittenEstimationProps) {
  const [animatedProbability, setAnimatedProbability] = useState(0);
  const [animatedWidth, setAnimatedWidth] = useState('0%');

  useEffect(() => {
    if (isVisible) {
      const duration = 1500;
      const steps = 60;
      const increment = probability / steps;
      let current = 0;

      const timer = setInterval(() => {
        current += increment;
        if (current >= probability) {
          setAnimatedProbability(probability);
          setAnimatedWidth(`${probability}%`);
          clearInterval(timer);
        } else {
          setAnimatedProbability(Math.round(current * 10) / 10);
          setAnimatedWidth(`${current}%`);
        }
      }, duration / steps);

      return () => clearInterval(timer);
    }
  }, [probability, isVisible]);

  const getIndicator = (prob: number) => {
    if (prob < 25) return { color: 'from-accent-500 to-emerald-400', label: 'Human-Written', icon: CheckCircle, description: 'Your resume appears to be authentically written' };
    if (prob < 50) return { color: 'from-green-500 to-teal-400', label: 'Mostly Human', icon: CheckCircle, description: 'Minor AI assistance detected' };
    if (prob < 75) return { color: 'from-yellow-500 to-amber-400', label: 'Mixed Content', icon: AlertTriangle, description: 'Significant AI assistance may be present' };
    return { color: 'from-red-500 to-rose-400', label: 'AI-Generated', icon: Wand2, description: 'Content appears heavily AI-assisted' };
  };

  const indicator = getIndicator(probability);
  const Icon = indicator.icon;

  return (
    <div className={`glass-card p-8 transition-all duration-1000 delay-300 ${
      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
    }`}>
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg">
          <Sparkles className="w-5 h-5 text-amber-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-800">AI Content Detection</h3>
      </div>

      {/* Main Score Display */}
      <div className="relative mb-6">
        <div className="flex items-end justify-center mb-4">
          <span className={`text-5xl font-bold bg-gradient-to-r ${indicator.color} bg-clip-text text-transparent`}>
            {animatedProbability}%
          </span>
          <span className="text-lg text-gray-500 ml-2 mb-2">AI-written</span>
        </div>

        {/* Probability Bar */}
        <div className="relative h-4 rounded-full bg-gray-200 overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${indicator.color} transition-all duration-1000 ease-out`}
            style={{ width: animatedWidth }}
          />
          {/* Animated shimmer effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-scan" />
        </div>

        {/* Threshold markers */}
        <div className="flex justify-between mt-2 text-xs text-gray-400">
          <span>Human</span>
          <span>25%</span>
          <span>50%</span>
          <span>75%</span>
          <span>AI</span>
        </div>
      </div>

      {/* Status Card */}
      <div className={`p-4 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200`}>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg bg-gradient-to-br ${indicator.color.replace('from-', 'bg-').split(' ')[0]}/20`}>
            <Icon className={`w-5 h-5 ${indicator.color.split('-')[1] === 'accent' ? 'text-emerald-600' : indicator.color.includes('yellow') ? 'text-amber-600' : indicator.color.includes('red') ? 'text-red-600' : 'text-emerald-600'}`} />
          </div>
          <div>
            <p className={`font-semibold ${indicator.color.split('-')[1] === 'accent' ? 'text-emerald-700' : indicator.color.includes('yellow') ? 'text-amber-700' : indicator.color.includes('red') ? 'text-red-700' : 'text-emerald-700'}`}>
              {indicator.label}
            </p>
            <p className="text-sm text-gray-600">{indicator.description}</p>
          </div>
        </div>
      </div>

      {/* Analysis Breakdown */}
      <div className="mt-6 space-y-3">
        <p className="text-sm font-medium text-gray-700">Analysis Breakdown:</p>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-3 bg-accent-50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Sentence Variety</span>
              <span className="font-semibold text-accent-600">{Math.max(5, 100 - probability * 0.8)}%</span>
            </div>
          </div>
          <div className="p-3 bg-primary-50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Unique Phrasing</span>
              <span className="font-semibold text-primary-600">{Math.max(20, 100 - probability * 0.6)}%</span>
            </div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Personal Voice</span>
              <span className="font-semibold text-gray-700">{Math.max(30, 90 - probability * 0.5)}%</span>
            </div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Structure</span>
              <span className="font-semibold text-gray-700">{65 + probability * 0.2}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="mt-6 p-4 bg-amber-50 rounded-xl border border-amber-200">
        <p className="text-sm text-amber-800">
          <strong>Tip:</strong> Personalize your resume with specific achievements, metrics, and unique experiences to improve authenticity and ATS performance.
        </p>
      </div>
    </div>
  );
}
