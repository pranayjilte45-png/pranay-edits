import { AlertCircle, ArrowLeft, Film, Loader2, Lock } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';

export default function AdminLoginPage() {
  const { user, isAdmin, loading, signIn, signOut } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!loading && user && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (!isSupabaseConfigured) {
      setError('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.');
      return;
    }

    if (!email.trim() || !password) {
      setError('Enter both your admin email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await signIn(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err?.message || 'Invalid login credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#080808] px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-xs font-medium text-[#A1A1AA] transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Public Portfolio
        </Link>

        <div className="rounded-2xl border border-white/10 bg-[#141414] p-7 shadow-2xl sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#FF6B35]/40 bg-[#FF6B35]/10 text-[#FF6B35]">
              <Film className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-xl font-bold text-white">PRANAY EDITS</h1>
              <p className="font-mono text-[11px] uppercase tracking-widest text-[#FF6B35]">
                Private Admin Portal
              </p>
            </div>
          </div>

          {!isSupabaseConfigured && (
            <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
              Supabase environment variables are missing. Configure <code>.env</code> and run{' '}
              <code>supabase/schema.sql</code> to enable admin authentication.
            </div>
          )}

          {user && !isAdmin && !loading && (
            <div className="mt-6 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-xs text-red-200">
              <p className="font-semibold">Access Denied</p>
              <p className="mt-1">
                Signed in as <strong>{user.email}</strong>, which does not have <code>admin</code>{' '}
                privileges. Promote this account in Supabase or sign in with your authorized admin account.
              </p>
              <button
                type="button"
                onClick={signOut}
                className="mt-3 rounded-lg bg-red-500/20 px-3 py-1.5 font-semibold text-white hover:bg-red-500/30"
              >
                Sign Out
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@yourdomain.com"
                required
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-white placeholder-[#A1A1AA]/40 focus:border-[#FF6B35] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-white placeholder-[#A1A1AA]/40 focus:border-[#FF6B35] focus:outline-none"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !isSupabaseConfigured}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF6B35] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#FF8559] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Authenticating...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" /> Sign In to Dashboard
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
