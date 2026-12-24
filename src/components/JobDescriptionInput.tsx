import { useState, FormEvent } from 'react';
import { Briefcase, ClipboardList, Sparkles, X } from 'lucide-react';

interface JobDescriptionInputProps {
  onSubmit: (jobDescription: string) => void;
  disabled?: boolean;
}

export function JobDescriptionInput({ onSubmit, disabled }: JobDescriptionInputProps) {
  const [value, setValue] = useState('');
  const [expanded, setExpanded] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(value.trim());
  };

  const handleSkip = () => onSubmit('');

  return (
    <div className="glass-card p-8 mb-8">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-gradient-to-br from-primary-100 to-accent-100 rounded-lg">
          <Briefcase className="w-5 h-5 text-primary-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-800">Step 1: Add a Job Description</h3>
      </div>
      <p className="text-gray-500 text-sm mb-5">
        Paste the job posting you're targeting. We'll compare your resume against it and show how
        well you match. You can also skip this and get a general analysis.
      </p>

      {!expanded ? (
        <button
          onClick={() => setExpanded(true)}
          disabled={disabled}
          className="w-full py-8 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 hover:border-primary-300 hover:text-primary-500 hover:bg-primary-50/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="flex flex-col items-center gap-2">
            <ClipboardList className="w-6 h-6" />
            <span className="font-medium">Click to paste a job description</span>
            <span className="text-xs">Optional — improves match accuracy</span>
          </span>
        </button>
      ) : (
        <form onSubmit={handleSubmit}>
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            disabled={disabled}
            rows={8}
            placeholder="Paste the full job description here — responsibilities, required skills, qualifications..."
            className="w-full p-4 rounded-xl border border-gray-200 bg-white/90 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition resize-y disabled:opacity-50"
          />
          <div className="flex flex-col sm:flex-row gap-3 mt-4">
            <button
              type="submit"
              disabled={disabled || value.trim().length < 30}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-accent-500 text-white font-medium hover:shadow-lg hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Continue to Resume Upload
            </button>
            <button
              type="button"
              onClick={handleSkip}
              disabled={disabled}
              className="px-6 py-3 rounded-xl bg-gray-100 text-gray-600 font-medium hover:bg-gray-200 transition-all duration-300 disabled:opacity-50"
            >
              Skip — Analyze Without It
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export function JobDescriptionBadge({
  jobDescription,
  onClear,
}: {
  jobDescription: string;
  onClear?: () => void;
}) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl bg-primary-50/80 border border-primary-100 mb-8 animate-fade-in">
      <Briefcase className="w-4 h-4 text-primary-600 mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-primary-700 uppercase tracking-wide mb-1">
          Analyzing against your target job
        </p>
        <p className="text-sm text-gray-600 line-clamp-2">{jobDescription}</p>
      </div>
      {onClear && (
        <button
          onClick={onClear}
          className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-white transition"
          title="Remove job description"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
