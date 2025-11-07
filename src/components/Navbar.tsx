import { useEffect, useState, useCallback } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useGoogleLogin, googleLogout } from '@react-oauth/google';
import useTheme from './useTheme';
import { api } from '@/lib/api';
import networkingLogo from "/public/networking-logo.png";
import {LinkNetLogo2} from "@/components/linknet-logo_2";
import {ThemeToggle} from "@/components/theme-toggle";

interface User {
  name?: string;
  email?: string;
}

interface NavbarProps {
  isAuthed: boolean;
}

export default function Navbar({ isAuthed }: NavbarProps) {
  const [user, setUser] = useState<User | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  useEffect(() => {
    let mounted = true
    if (!isAuthed) { setUser(null); return }
    ;(async () => {
      try {
        const r = await api('/auth/me')
        if (!mounted) return
        if (r.ok) setUser(await r.json())
      } catch (e) {
          console.error(e);
      }
    })()
    return () => { mounted = false }
  }, [isAuthed])

  // Google Auth Code flow for "Switch account" if needed
  const googleLogin = useGoogleLogin({
    flow: 'auth-code',
    onSuccess: async ({ code }) => {
      try {
        const r = await api('/auth/google/code', { method: 'POST', body: JSON.stringify({ code }) })
        if (!r.ok) throw new Error(await r.text())
        navigate('/', { replace: true })
      } catch (e) { console.error(e); alert('Sign-in failed') }
    },
    onError: () => alert('Google Login Failed'),
  })

  const handleLogout = useCallback(async () => {
    try { await api('/auth/logout', { method: 'POST' }) } catch { console.error('Logout failed'); }
    try { googleLogout(); } catch { console.error('Google Logout failed'); }
    navigate('/signin', { replace: true })
  }, [navigate])

  const handleSwitchAccount = useCallback(async () => {
    try { await api('/auth/logout', { method: 'POST' }) } catch { console.error('Logout failed'); }
    try { googleLogout() } catch { console.error('Google Logout failed'); }
    googleLogin()
  }, [googleLogin])

    // Basic avatar fallback (initials)
    const initials = user?.name?.trim()?.split(/\s+/).map(s => s[0]).join("")?.toUpperCase()?.slice(0,2) || "U";

  const Links = () => (
    <ul className="flex flex-col gap-2 md:flex-row md:items-center md:gap-6">
      <li><NavLink to="/" className={({isActive}) => `px-2 py-1 rounded ${isActive? 'text-royal-gold' : ''}`}>Home</NavLink></li>
      <li><NavLink to="/feed" className="px-2 py-1 rounded">Feed</NavLink></li>
      <li><NavLink to="/messages" className="px-2 py-1 rounded">Messages</NavLink></li>
      <li><NavLink to="/settings" className="px-2 py-1 rounded">Settings</NavLink></li>
    </ul>
  )

  return (
    <>
      {/* Top bar visible on all sizes */}
      <header className="sticky top-0 z-40 w-full border-b border-black/10 bg-base-white/90 backdrop-blur dark:border-white/10 dark:bg-base-black/60">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setDrawerOpen(true)} className="inline-flex items-center justify-center rounded bg-royal-purple px-2 py-1 text-base-white md:hidden">☰</button>
            <NavLink to="/" className="text-lg font-semibold text-royal-blue dark:text-royal-gold">
              <LinkNetLogo2 size="sm" showText />
            </NavLink>
          </div>
          <nav className="hidden md:block">{isAuthed ? <Links /> : null}</nav>
          <div className="flex items-center gap-2">
            {/*<button onClick={toggleTheme} className="rounded border border-black/10 px-3 py-1 text-sm dark:border-white/10 dark:bg-base-black" title="Toggle theme">
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>*/}
            {/*<div className="flex items-center justify-between pt-2 border-border">*/}
              {/*<span className="text-sm text-muted-foreground">Theme</span>*/}
              <ThemeToggle />
            {/*</div>*/}
            {isAuthed ? (
              <details className="relative">
                <summary className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-full border border-black/10 bg-white text-sm font-semibold dark:border-white/10 dark:bg-base-black">{initials}</summary>
                <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-md border border-black/10 bg-base-white shadow-card dark:border-white/10 dark:bg-base-black">
                  <div className="border-b border-black/5 px-3 py-2 text-sm text-black/70 dark:border-white/10 dark:text-white/70">{user?.name || user?.email || 'User'}</div>
                  <button onClick={() => navigate('/profile')} className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10">Profile</button>
                  <button onClick={handleSwitchAccount} className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10">Switch account</button>
                  <button onClick={handleLogout} className="block w-full px-3 py-2 text-left text-sm text-royal-auburn hover:bg-black/5 dark:hover:bg-white/10">Sign out</button>
                </div>
              </details>
            ) : (
              <button onClick={() => navigate('/signin')} className="rounded bg-gradient-to-r from-royal-auburn to-royal-purple hover:from-royal-auburn-dark hover:to-royal-purple-dark text-base-white shadow-lg shadow-royal-purple/30 px-4 py-2 hover:bg-royal-blue">Sign in</button>
            )}
          </div>
        </div>
      </header>

      {/* Left drawer for small screens */}
      <div className={`fixed inset-y-0 left-0 z-50 w-72 transform bg-base-white p-4 shadow-card transition-transform dark:bg-base-black md:hidden ${drawerOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-4 flex items-center justify-between">
          <NavLink to="/" onClick={() => setDrawerOpen(false)} className="text-lg font-semibold text-royal-blue dark:text-royal-gold">RoyalNet</NavLink>
          <button onClick={() => setDrawerOpen(false)} className="rounded px-2 py-1">✕</button>
        </div>
        <div className="mb-4 flex items-center gap-2">
          {/*<button onClick={toggleTheme} className="rounded border border-black/10 bg-white px-3 py-1 text-sm dark:border-white/10 dark:bg-base-black">{theme === 'dark' ? 'Light' : 'Dark'} mode</button>*/}
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <span className="text-sm text-muted-foreground">Theme</span>
            <ThemeToggle />
          </div>
        </div>
        {isAuthed ? (
          <div className="flex flex-col gap-2">
            <NavLink to="/" onClick={() => setDrawerOpen(false)} className="rounded px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10">Home</NavLink>
            <NavLink to="/feed" onClick={() => setDrawerOpen(false)} className="rounded px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10">Feed</NavLink>
            <NavLink to="/messages" onClick={() => setDrawerOpen(false)} className="rounded px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10">Messages</NavLink>
            <NavLink to="/settings" onClick={() => setDrawerOpen(false)} className="rounded px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10">Settings</NavLink>
            <hr className="my-2 border-black/10 dark:border-white/10" />
            <button onClick={() => { setDrawerOpen(false); navigate('/profile') }} className="rounded px-3 py-2 text-left hover:bg-black/5 dark:hover:bg-white/10">Profile</button>
            <button onClick={() => { setDrawerOpen(false); handleSwitchAccount() }} className="rounded px-3 py-2 text-left hover:bg-black/5 dark:hover:bg-white/10">Switch account</button>
            <button onClick={() => { setDrawerOpen(false); handleLogout() }} className="rounded px-3 py-2 text-left text-royal-auburn hover:bg-black/5 dark:hover:bg-white/10">Sign out</button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="px-1 text-sm text-black/60 dark:text-white/70">Welcome to RoyalNet</p>
            <button onClick={() => { setDrawerOpen(false); navigate('/signin') }} className="rounded bg-royal-purple px-3 py-2 text-base-white">Sign in</button>
          </div>
        )}
      </div>
      {drawerOpen && (
        <div 
          onClick={() => setDrawerOpen(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setDrawerOpen(false);
            }
          }}
          tabIndex={0}
          role="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/40 md:hidden cursor-pointer"
        />
      )}
    </>
  )
}