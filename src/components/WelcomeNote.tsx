import { FileText, User } from 'lucide-react';

export function WelcomeNote({ userName, variant }: { userName?: string; variant: 'pre' | 'post' }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl p-6 sm:p-8 mb-8 animate-fade-in ${
        variant === 'pre' ? 'glass-card' : 'glass-card'
      }`}
    >
      <div className="absolute -top-16 -right-16 w-48 h-48 bg-gradient-to-br from-fuchsia-200/50 via-rose-200/40 to-amber-200/50 rounded-full blur-2xl pointer-events-none" />
      <div className="relative z-10 flex items-start gap-4">
        <div className="hidden sm:flex w-12 h-12 rounded-xl bg-gradient-to-br from-sky-500 via-fuchsia-500 to-amber-500 items-center justify-center shrink-0 shadow-lg shadow-fuchsia-500/25">
          {variant === 'pre' ? (
            <FileText className="w-6 h-6 text-white" />
          ) : (
            <User className="w-6 h-6 text-white" />
          )}
        </div>
        <div>
          <p className="text-xs font-semibold text-fuchsia-600 uppercase tracking-wider mb-1">
            A note from Sai Sankeerth
          </p>
          {variant === 'pre' ? (
            <>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">
                Welcome to your smarter job hunt
              </h2>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                Hi, I'm Sai Sankeerth — I built this tool because a great candidate should never be
                filtered out by a robot. Sign in, upload your resume, and get an honest,
                easy-to-read breakdown of how to make it stronger. Every field is welcome here,
                whether you're an engineer, a nurse, a teacher, or anything in between.
              </p>
            </>
          ) : (
            <>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">
                Welcome back{userName ? `, ${userName}` : ''}!
              </h2>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                Ready to sharpen your resume? Paste a job description, upload your resume, and
                I'll show you exactly where you stand — and how to climb higher. Good luck, you've
                got this.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
