import { useState, FormEvent } from 'react';
import { FileSearch, Lock, Mail, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import { supabase } from '../utils/supabase';

const GENERIC_ERROR = 'Something went wrong. Please try again in a moment.';
const INVALID_EMAIL = 'Please enter a valid email address.';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Client-side mirror of the server-side domain check (block_invalid_email_domains migration).
// The server enforces the final say; this only gives faster feedback in the form.
const BLOCKED_DOMAINS = new Set([
  'example.com', 'example.org', 'example.net',
  'sample.com', 'test.com', 'domain.com',
  'mailinator.com', '10minutemail.com', 'guerrillamail.com',
  'yopmail.com', 'trashmail.com', 'sharklasers.com',
  'getnada.com', 'dispostable.com', 'maildrop.cc',
  'fakeinbox.com', 'mailnesia.com', 'tempmailo.com',
  'temp-mail.org', 'throwawaymail.com',
]);

function isAllowedDomain(email: string): boolean {
  const domain = email.split('@')[1]?.toLowerCase() ?? '';
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/.test(domain)) {
    return false;
  }
  return !BLOCKED_DOMAINS.has(domain);
}

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email) && isAllowedDomain(email);
}

interface AuthScreenProps {
  onAuthenticated: (isAdmin: boolean) => void;
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [stage, setStage] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const sendCode = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isValidEmail(email)) {
      setError(INVALID_EMAIL);
      return;
    }

    setLoading(true);
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    });
    setLoading(false);

    if (otpError) {
      setError(GENERIC_ERROR);
      return;
    }

    setSent(true);
    setStage('otp');
  };

  const verifyCode = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^\d{6}$/.test(otp)) {
      setError('Enter the 6-digit code from your email.');
      return;
    }

    setLoading(true);
    const { data, error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token: otp,
      type: 'email',
    });
    setLoading(false);

    if (verifyError || !data.session) {
      setError(verifyError?.message === 'Email not confirmed' ? GENERIC_ERROR : 'That code is not valid or has expired. Request a new one.');
      return;
    }

    const { data: roleData } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', data.session.user.id)
      .maybeSingle();

    const admin = roleData?.role === 'admin';
    if (isAdminLogin && !admin) {
      setError('This account does not have admin access.');
      await supabase.auth.signOut();
      return;
    }

    onAuthenticated(admin);
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <div className="inline-flex relative mb-4">
          <div className="absolute inset-0 bg-gradient-to-br from-sky-500 via-fuchsia-500 to-amber-500 rounded-2xl blur-lg opacity-50 animate-pulse-slow" />
          <div className="relative bg-gradient-to-br from-sky-500 via-fuchsia-500 to-amber-500 p-3 rounded-2xl">
            <FileSearch className="w-8 h-8 text-white" />
          </div>
        </div>
        <h1 className="text-3xl font-bold gradient-text">Resume ATS Analyzer</h1>
        <p className="text-gray-500 mt-2">
          {stage === 'email' ? 'Sign in with a one-time code — no password needed' : sent ? `We sent a 6-digit code to ${email}` : 'Enter your code'}
        </p>
      </div>

      <div className="bg-white/85 backdrop-blur-xl rounded-2xl shadow-xl shadow-sky-900/5 border border-white/60 p-8">
        {stage === 'email' ? (
          <>
            <div className="flex gap-2 mb-6 p-1 bg-gray-100 rounded-xl">
              <button
                onClick={() => setIsAdminLogin(false)}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
                  !isAdminLogin ? 'bg-white shadow text-sky-600' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Mail className="w-4 h-4" />
                Customer Login
              </button>
              <button
                onClick={() => setIsAdminLogin(true)}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
                  isAdminLogin ? 'bg-white shadow text-fuchsia-600' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                Admin Login
              </button>
            </div>

            <form onSubmit={sendCode} className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value.trim())}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white/90 focus:outline-none focus:ring-2 focus:ring-fuchsia-400 focus:border-transparent transition"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 via-fuchsia-500 to-amber-500 text-white font-medium hover:shadow-lg hover:opacity-95 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                {loading ? 'Sending code...' : 'Email Me a Login Code'}
              </button>
            </form>
          </>
        ) : (
          <form onSubmit={verifyCode} className="space-y-5">
            <div>
              <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-1.5">
                6-digit code
              </label>
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white/90 text-center text-2xl tracking-[0.5em] font-semibold focus:outline-none focus:ring-2 focus:ring-fuchsia-400 focus:border-transparent transition"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 via-fuchsia-500 to-amber-500 text-white font-medium hover:shadow-lg hover:opacity-95 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300"
            >
              {loading ? 'Checking code...' : 'Verify & Sign In'}
            </button>

            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                onClick={() => {
                  setStage('email');
                  setOtp('');
                  setError(null);
                }}
                className="text-gray-500 hover:text-gray-700 transition"
              >
                Use a different email
              </button>
              <button
                type="button"
                onClick={sendCode}
                className="font-medium text-fuchsia-600 hover:text-fuchsia-700 transition"
              >
                Resend code
              </button>
            </div>

            {sent && !error && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-sm text-emerald-700">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                <span>Code sent! If it doesn't appear within a minute, check your spam folder.</span>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
