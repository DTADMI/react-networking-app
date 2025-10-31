import { useEffect, useState, useCallback } from "react";
import { useGoogleLogin, googleLogout } from '@react-oauth/google';
import { useNavigate } from "react-router-dom";
import Spinner from "../pages/Spinner";
import Navbar from "./Navbar.jsx";

export default function SignIn() {
    const navigate = useNavigate();
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);

    // Programmatic login for "Switch account" button
    // Auth Code flow: returns { code }
    const googleLogin = useGoogleLogin({
        flow: 'auth-code',
        onSuccess: async (/*tokenResponse*/ { code }) => {
            try {
                await fetch(`${import.meta.env.VITE_API_BASE}/auth/google/code`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ /*idToken*/ code })
                });
                navigate('/', { replace: true });
            } catch (e) {
                console.error(e);
                alert('Sign-in failed');
            }
        },
        onError: () => {
            alert('Google Login Failed');
        },
        // ux_mode: 'popup' is default; keep popup for smoother UX in-app
        // auto_select: false, // keeps chooser more likely
    });

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                const res = await fetch(`${import.meta.env.VITE_API_BASE}/auth/me`, { credentials: 'include' });
                if (!mounted) return;
                if (res.ok) {
                    const data = await res.json();
                    setSession(data);
                }
            } finally {
                if (mounted) setLoading(false);
            }
        })();
        return () => { mounted = false; };
    }, []);

    const switchAccount = useCallback(async () => {
        try {
            await fetch(`${import.meta.env.VITE_API_BASE}/auth/logout`, { method: 'POST', credentials: 'include' });
        } catch {
            console.error('Logout failed');
        }
        try {
            googleLogout();
        } catch {
            console.error('Google Logout failed');
        }
        googleLogin();
    }, [googleLogin]);

  return (
    <div className="min-h-screen">
      <Navbar isAuthed={false} />
      <main className="mx-auto flex max-w-7xl items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-black/10 bg-white p-6 shadow-card dark:border-white/10 dark:bg-base-black">
          <h1 className="mb-2 text-center text-2xl font-semibold text-royal-blue dark:text-royal-gold">Welcome to RoyalNet</h1>
          <p className="mb-6 text-center text-sm text-black/60 dark:text-white/70">Connect with your network using your Google account</p>

          {loading ? (
            <div className="py-10 text-center text-sm text-black/60 dark:text-white/70"><Spinner /></div>
          ) : session ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-royal-blue/20 bg-royal-blue/5 p-4 text-sm dark:border-royal-gold/20 dark:bg-royal-gold/10">
                You are already signed in as <strong>{session.email || session.name}</strong>.
              </div>
              <div className="flex gap-3">
                <button onClick={() => navigate('/', { replace: true })} className="flex-1 rounded-lg bg-royal-green px-4 py-2 font-medium text-white hover:brightness-110">Continue</button>
                <button onClick={switchAccount} className="flex-1 rounded-lg border border-black/10 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10">Switch account</button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">

              <button onClick={() => googleLogin()} className="flex w-full items-center justify-center gap-2 rounded-lg bg-royal-purple px-4 py-3 font-medium text-white hover:bg-royal-blue">
                <span>Sign in with Google</span>
              </button>
              <p className="text-center text-xs text-black/50 dark:text-white/60">By continuing, you agree to our Terms and Privacy Policy.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}