import { useEffect, useState, useCallback } from "react";
import { useGoogleLogin, googleLogout } from '@react-oauth/google';
import { useNavigate } from "react-router-dom";
import Spinner from "../pages/Spinner";
import Navbar from "./Navbar";
import { api } from '@/lib/api';
import { useTranslation } from 'react-i18next';

type Session = {
  email?: string;
  name?: string;
} | null;

export default function SignIn() {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [session, setSession] = useState(null as Session);
    const [loading, setLoading] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

  const googleLogin = useGoogleLogin({
    flow: 'auth-code',
    onSuccess: async ({ code }) => {
      try {
        setError('')
        const r = await api('/auth/google/code', { method: 'POST', body: JSON.stringify({ code }) });
        if (!r.ok) throw new Error(await r.text())
        navigate('/', { replace: true });
      } catch (e) { console.error(e); setError(t('signin.google') + ' failed'); }
    },
    onError: () => setError(t('signin.google') + ' popup failed'),
  })

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await api('/auth/me')
        if (!mounted) return
        if (res.ok) setSession(await res.json())
      } finally { if (mounted) setLoading(false) }
    })()
    return () => { mounted = false }
  }, [])

  const switchAccount = useCallback(async () => {
    try { await api('/auth/logout', { method: 'POST' }) } catch { console.error('Logout failed'); }
    try { googleLogout() } catch { console.error('Google Logout failed'); }
    googleLogin();
  }, [googleLogin])

  const submitEmailPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    try {
      const r = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
      if (!r.ok) throw new Error(await r.text())
      navigate('/', { replace: true })
    } catch (e) {
      console.error(e)
      setError(t('signin.submit') + ' failed')
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar isAuthed={false} />
      <main className="mx-auto flex max-w-7xl items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl p-6 shadow-card bg-gradient-to-br from-royal-blue-dark via-royal-purple-dark to-black shadow-card dark:from-royal-purple dark:via-royal-orange dark:to-white">
          <h1 className="mb-2 text-center text-2xl font-semibold bg-gradient-to-r dark:from-royal-auburn dark:via-royal-purple dark:to-royal-blue from-royal-orange via-royal-auburn to-yellow-light bg-clip-text text-transparent">{t('signin.welcome')}</h1>
          <p className="mb-6 text-center text-sm dark:text-black/60 text-white/70">{t('signin.subtitle')}</p>

          {loading ? (
            <div className="py-10 text-center text-sm text-black/60 dark:text-white/70"><Spinner /></div>
          ) : session ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-royal-blue/20 bg-royal-blue/5 p-4 text-sm dark:border-royal-gold/20 dark:bg-royal-gold/10">
                {t('signin.already', { user: session.email || session.name })}
              </div>
              <div className="flex gap-3">
                <button onClick={() => navigate('/', { replace: true })} className="flex-1 rounded-lg bg-royal-green px-4 py-2 font-medium text-white hover:brightness-110">{t('signin.continue')}</button>
                <button onClick={switchAccount} className="flex-1 rounded-lg border border-black/10 px-4 py-2 font-medium hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10">{t('signin.switch')}</button>
              </div>
            </div>
          ) : (
            <>
              {error && <div className="mb-3 rounded-md border border-royal-auburn/30 bg-royal-auburn/10 p-2 text-sm text-royal-auburn">{error}</div>}

              <div className="space-y-3">
                <button onClick={() => googleLogin()} className="flex w-full items-center justify-center gap-2 rounded-lg dark:bg-royal-purple bg-royal-orange px-4 py-3 font-medium text-white dark:hover:bg-royal-blue hover:bg-royal-auburn">
                  <span>{t('signin.google')}</span>
                </button>

                <div className="my-2 flex items-center gap-3 text-xs text-black/50 dark:text-white/60">
                  <div className="h-px flex-1 dark:bg-black/10 bg-white/10"></div>
                  <span className="dark:text-black/60 text-white/60">{t('signin.or')}</span>
                  <div className="h-px flex-1 dark:bg-black/10 bg-white/10"></div>
                </div>

                <form onSubmit={submitEmailPassword} className="space-y-3">
                  <input value={email} onChange={e => setEmail(e.target.value)} type="email" required placeholder={t('signin.email')} className="w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-royal-blue dark:border-white/10 dark:bg-base-black" />
                  <input value={password} onChange={e => setPassword(e.target.value)} type="password" required placeholder={t('signin.password')} className="w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-royal-blue dark:border-white/10 dark:bg-base-black" />
                  <button type="submit" className="w-full rounded-lg bg-royal-green px-4 py-2 font-medium text-white hover:brightness-110">{t('signin.submit')}</button>
                </form>
                <p className="mt-4 text-center text-sm text-white/70 dark:text-black/60">
                  {t('signin.newHere')} <a href="/signup" className="underline">{t('signin.create')}</a>
                </p>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}