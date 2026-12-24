import { ReactNode } from 'react';
import { FileSearch, Sparkles } from 'lucide-react';

export function Header({ user }: { user?: ReactNode }) {
  return (
    <header className="relative z-10 py-6 px-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-sky-500 via-fuchsia-500 to-amber-500 rounded-xl blur-lg opacity-50 animate-pulse-slow" />
            <div className="relative bg-gradient-to-br from-sky-500 via-fuchsia-500 to-amber-500 p-2.5 rounded-xl">
              <FileSearch className="w-6 h-6 text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-bold gradient-text">Resume ATS Analyzer</h1>
            <p className="text-sm text-gray-500">AI-Powered Resume Optimization</p>
          </div>
        </div>

        {user ? (
          user
        ) : (
          <div className="flex items-center gap-2 px-4 py-2 bg-white/70 backdrop-blur-sm rounded-full border border-fuchsia-200 shadow-sm">
            <Sparkles className="w-4 h-4 text-fuchsia-500 animate-pulse" />
            <span className="text-sm font-medium bg-gradient-to-r from-fuchsia-600 to-amber-600 bg-clip-text text-transparent">AI Enhanced</span>
          </div>
        )}
      </div>
    </header>
  );
}
