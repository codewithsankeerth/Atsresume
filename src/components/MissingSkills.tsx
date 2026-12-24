import { AlertCircle, CheckCircle2, PlusCircle } from 'lucide-react';
import { useState } from 'react';
import { detectResumeField, getFieldSkills, FIELD_LABELS, type ResumeField } from '../utils/skillTaxonomy';

interface MissingSkillsProps {
  detectedSkills: string[];
  missingSkills: string[];
  isVisible: boolean;
  resumeText?: string;
}

export function MissingSkills({ detectedSkills, missingSkills, isVisible, resumeText }: MissingSkillsProps) {
  const [activeTab, setActiveTab] = useState<'detected' | 'missing'>('detected');

  const field: ResumeField = resumeText ? detectResumeField(resumeText) : 'general';
  const commonSkills = getFieldSkills(field);

  const skillsToShow = activeTab === 'detected' ? detectedSkills : missingSkills;
  const allSkills = commonSkills.filter(skill =>
    !detectedSkills.includes(skill) && !missingSkills.includes(skill)
  );

  return (
    <div className={`glass-card p-8 transition-all duration-1000 delay-200 ${
      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
    }`}>
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-gradient-to-br from-accent-100 to-emerald-100 rounded-lg">
          <PlusCircle className="w-5 h-5 text-accent-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-800">Skills Analysis</h3>
      </div>

      {field !== 'general' && (
        <p className="text-sm text-gray-500 mb-6">
          Suggestions tailored for a <span className="font-medium text-gray-700">{FIELD_LABELS[field]}</span> resume.
        </p>
      )}

      {/* Tab Switcher */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('detected')}
          className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all duration-300 ${
            activeTab === 'detected'
              ? 'bg-accent-500 text-white shadow-lg shadow-accent-500/25'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <span className="flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Detected ({detectedSkills.length})
          </span>
        </button>
        <button
          onClick={() => setActiveTab('missing')}
          className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all duration-300 ${
            activeTab === 'missing'
              ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/25'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <span className="flex items-center justify-center gap-2">
            <AlertCircle className="w-4 h-4" />
            Missing ({missingSkills.length})
          </span>
        </button>
      </div>

      {/* Skills Tags */}
      <div className="min-h-[200px]">
        <div className="flex flex-wrap gap-2">
          {skillsToShow.map((skill, index) => (
            <span
              key={skill}
              className={`confetti-chip animate-scale-in`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {activeTab === 'detected' ? (
                <CheckCircle2 className="w-3 h-3 mr-1 inline" />
              ) : (
                <AlertCircle className="w-3 h-3 mr-1 inline" />
              )}
              {skill}
            </span>
          ))}
        </div>

        {activeTab === 'missing' && missingSkills.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-accent-500 animate-pulse-slow" />
            <p>Great! No critical skills are missing from your resume.</p>
          </div>
        )}
      </div>

      {/* Suggested Skills */}
      {activeTab === 'missing' && allSkills.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-500 mb-3">Common skills to consider adding:</p>
          <div className="flex flex-wrap gap-2">
            {allSkills.slice(0, 8).map((skill, index) => (
              <span
                key={skill}
                className="confetti-chip opacity-60 hover:opacity-100"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-accent-50 rounded-xl">
            <p className="text-2xl font-bold text-accent-600">{detectedSkills.length}</p>
            <p className="text-sm text-gray-600">Skills Detected</p>
          </div>
          <div className="text-center p-4 bg-amber-50 rounded-xl">
            <p className="text-2xl font-bold text-amber-600">{missingSkills.length}</p>
            <p className="text-sm text-gray-600">Skills to Add</p>
          </div>
        </div>
      </div>
    </div>
  );
}
