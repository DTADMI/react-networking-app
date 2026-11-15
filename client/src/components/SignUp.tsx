import { useEffect, useState, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "./Navbar";
import Spinner from "../pages/Spinner";
import { api } from '@/lib/api';

export default function SignUp() {
  const navigate = useNavigate();
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await api('/auth/me');
        if (!mounted) return;
        if (res.ok) {
          setSession(await res.json());
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false };
  }, []);

  const switchAccount = useCallback(async () => {
    try { await api('/auth/logout', { method: 'POST' }) } catch { /* ignore */ }
    setSession(null);
    // stay on signup page to let the user register a new account
  }, []);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      const r = await api('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
      if (!r.ok) throw new Error(await r.text());
      // Attempt automatic login after successful registration
      try {
        const login = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
        if (login.ok) {
          navigate('/', { replace: true });
          return;
        }
      } catch {}
      // Fallback to sign-in page if auto-login failed
      navigate('/signin', { replace: true });
    } catch (e) {
      console.error(e);
      setError('Failed to create account');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar isAuthed={false} />
      <main className="mx-auto flex max-w-7xl items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl p-6 shadow-card bg-gradient-to-br from-royal-blue-dark via-royal-purple-dark to-black shadow-card dark:from-royal-purple dark:via-royal-orange dark:to-white">
          <h1 className="mb-2 text-center text-2xl font-semibold bg-gradient-to-r dark:from-royal-auburn dark:via-royal-purple dark:to-royal-blue from-royal-orange via-royal-auburn to-yellow-light bg-clip-text text-transparent">Create your account</h1>
          <p className="mb-6 text-center text-sm dark:text-black/60 text-white/70">Join LinkNet in a few seconds</p>

          {loading ? (
            <div className="py-10 text-center text-sm text-black/60 dark:text-white/70"><Spinner /></div>
          ) : session ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-royal-blue/20 bg-royal-blue/5 p-4 text-sm dark:border-royal-gold/20 dark:bg-royal-gold/10">
                You are currently signed in as <strong>{session.email || session.name}</strong>.
              </div>
              <div className="flex gap-3">
                <button onClick={() => navigate('/', { replace: true })} className="flex-1 rounded-lg bg-royal-green px-4 py-2 font-medium text-white hover:brightness-110">Continue</button>
                <button onClick={switchAccount} className="flex-1 rounded-lg border border-black/10 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10">Switch account</button>
              </div>
            </div>
          ) : (
            <>
              {error && <div className="mb-3 rounded-md border border-royal-auburn/30 bg-royal-auburn/10 p-2 text-sm text-royal-auburn">{error}</div>}
              <form onSubmit={onSubmit} className="space-y-3">
                <input value={name} onChange={e => setName(e.target.value)} type="text" placeholder="Name" className="w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-royal-blue dark:border-white/10 dark:bg-base-black" />
                <input value={email} onChange={e => setEmail(e.target.value)} type="email" required placeholder="Email" className="w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-royal-blue dark:border-white/10 dark:bg-base-black" />
                <input value={password} onChange={e => setPassword(e.target.value)} type="password" required placeholder="Password" className="w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-royal-blue dark:border-white/10 dark:bg-base-black" />
                <input value={confirm} onChange={e => setConfirm(e.target.value)} type="password" required placeholder="Confirm password" className="w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-royal-blue dark:border-white/10 dark:bg-base-black" />
                <button disabled={submitting} type="submit" className="w-full rounded-lg bg-royal-purple px-4 py-2 font-medium text-white hover:brightness-110 disabled:opacity-60">{submitting ? 'Creating account…' : 'Create account'}</button>
              </form>
              <p className="mt-4 text-center text-sm text-white/70 dark:text-black/60">
                Already have an account? <Link to="/signin" className="underline">Sign in</Link>
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
