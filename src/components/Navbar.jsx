import { useCallback, useEffect, useState } from "react";
import PropTypes from 'prop-types';
import { NavLink, useNavigate } from "react-router-dom";
import { useGoogleLogin, googleLogout } from "@react-oauth/google";
import useTheme from './useTheme';
import ProtectedLinks from "./ProtectedLinks";

Navbar.propTypes = {
  isAuthed: PropTypes.bool.isRequired
};

export default function Navbar({ isAuthed }) {
    const [user, setUser] = useState(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    useEffect(() => {
        let mounted = true;
        if (!isAuthed) { setUser(null); return }
        (async () => {
            try {
                const res = await fetch(`${import.meta.env.VITE_API_BASE}/auth/me`, { credentials: 'include' });
                if (!mounted) return
                if (res.ok) {
                    const u = await res.json();
                    setUser(u);
                }
            } catch {
                // not logged in (but Home is protected by RequireAuth anyway)
            }
        })();
        return () => { mounted = false; };
    }, [isAuthed]);

    /*// Close dropdown when clicking outside
    useEffect(() => {
        function onDocClick(e) {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setOpen(false);
            }
        }
        document.addEventListener("click", onDocClick);
        return () => document.removeEventListener("click", onDocClick);
    }, []);*/

    // Programmatic Google login
    const googleLogin = useGoogleLogin({
        flow: 'auth-code',
        onSuccess: async (/*tokenResponse*/ { code }) => {
            try {
                //const idToken = tokenResponse.credential || tokenResponse.id_token || tokenResponse.access_token; // library returns credential for GoogleLogin, and id_token in useGoogleLogin for some flows
                // If you configured "auth-code" flow, exchange code instead. Default popup is token/implicit.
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

    const handleLogout = useCallback(async () => {
        try {
            const res = await fetch(`${import.meta.env.VITE_API_BASE}/auth/logout`, {
                method: 'POST',
                credentials: 'include'
            });
            if (res.ok) {
                googleLogout();
                console.log('Logout successful');
            } else {
                console.error('Logout failed');
            }
        } finally {
            navigate("/signin", { replace: true });
        }
    }, [navigate]);

    const handleSwitchAccount = useCallback(async () => {
        // 1) Clear current session
        try {
            await fetch(`${import.meta.env.VITE_API_BASE}/auth/logout`, {
                method: 'POST',
                credentials: 'include'
            });
        } catch {
            console.error('Logout failed');
        }
        // 2) Clear GIS session state to encourage chooser
        try {
            googleLogout();
        } catch {
            console.error('Google Logout failed');
        }
        // 3) Trigger Google login popup again
        googleLogin();
    }, [googleLogin]);

    // Basic avatar fallback (initials)
    const initials = user?.name?.trim()?.split(/\s+/).map(s => s[0]).join("")?.toUpperCase()?.slice(0,2) || "U";

    // Shared nav link list
    const navLinks = [
        { to: "/", text: "Home" },
        { to: "/feed", text: "Feed" },
        { to: "/messages", text: "Messages" },
        { to: "/settings", text: "Settings" }
    ];

  return (
    <>
      {/* Top bar (desktop/tablet) */}
      <header className="sticky top-0 z-40 w-full border-b border-black/10 bg-base-white/90 backdrop-blur dark:border-white/10 dark:bg-base-black/60">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setDrawerOpen(true)} className="md:hidden inline-flex items-center justify-center rounded bg-royal-purple px-2 py-1 text-base-white">
              ☰
            </button>
            <NavLink to="/" className="flex items-center">
                <img src="/networking-logo.png" alt="Logo" className="h-8 w-auto mr-2" />
                <span className="text-xl font-bold text-royal-gold">RoyalNet</span></NavLink>
          </div>
          <nav className="hidden md:ml-10 md:flex md:space-x-8">
            {isAuthed ? <ProtectedLinks links={navLinks} /> : null}
          </nav>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded border border-black/10 bg-base-white px-3 py-1 text-sm dark:border-white/10 dark:bg-base-black"
              title="Toggle theme"
            >
              {theme === 'dark' ? '🌞' : '🌙'}
            </button>
            {isAuthed ? (
              <div className="relative">
                <details className="group">
                  <summary className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-full border border-black/10 bg-base-white text-sm font-semibold dark:border-white/10 dark:bg-base-black">
                    {initials}
                  </summary>
                  <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-md border border-black/10 bg-base-white shadow-card dark:border-white/10 dark:bg-base-black">
                    <div className="border-b border-black/5 px-3 py-2 text-sm text-black/70 dark:border-white/10 dark:text-white/70">
                      {user?.name || user?.email || 'User'}
                    </div>
                    <button onClick={() => navigate('/profile')} className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-base-white/10">Profile</button>
                    <button onClick={handleSwitchAccount} className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-base-white/10">Switch account</button>
                    <button onClick={handleLogout} className="block w-full px-3 py-2 text-left text-sm text-royal-auburn hover:bg-black/5 dark:hover:bg-base-white/10">Sign out</button>
                  </div>
                </details>
              </div>
            ) : (
              <button onClick={() => navigate('/signin')} className="rounded bg-royal-purple px-4 py-2 text-white hover:bg-royal-blue"
              >
                  Sign in
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Left drawer (mobile / small screens) */}
      <div className={`fixed inset-y-0 left-0 z-50 w-72 transform bg-white p-4 shadow-card transition-transform dark:bg-base-black md:hidden ${drawerOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-4 flex items-center justify-between">
          <NavLink to="/" onClick={() => setDrawerOpen(false)} className="text-lg font-semibold text-royal-blue dark:text-royal-gold">
              RoyalNet
          </NavLink>
          <button onClick={() => setDrawerOpen(false)} className="rounded px-2 py-1">
              ✕
          </button>
        </div>

        <div className="mb-4 flex items-center gap-2">
          <button
              onClick={toggleTheme}
              className="w-full rounded border border-black/10 bg-white px-3 py-2 text-left text-sm dark:border-white/10 dark:bg-base-black"
          >
              {theme === 'dark' ? '🌞 Light Mode' : '🌙 Dark Mode'} mode
          </button>
        </div>

        {isAuthed ? (
          <div className="flex flex-col gap-2">
            <NavLink
                to="/"
                onClick={() => setDrawerOpen(false)}
                className="rounded px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10"
            >
                Home
            </NavLink>
            <NavLink
                to="/feed"
                onClick={() => setDrawerOpen(false)}
                className="rounded px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10"
            >
                Feed
            </NavLink>
            <NavLink
                to="/messages"
                onClick={() => setDrawerOpen(false)}
                className="rounded px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10"
            >
                Messages
            </NavLink>
            <NavLink
                to="/settings"
                onClick={() => setDrawerOpen(false)}
                className="rounded px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10"
            >
                Settings
            </NavLink>
            <hr className="my-2 border-black/10 dark:border-white/10" />
            <button
                onClick={() => {
                    setDrawerOpen(false);
                    navigate('/profile') }} className="rounded px-3 py-2 text-left hover:bg-black/5 dark:hover:bg:white/10"
            >
                Profile
            </button>
            <button
                onClick={() => {
                    setDrawerOpen(false);
                    handleSwitchAccount()
                }}
                className="rounded px-3 py-2
                 text-left hover:bg-black/5 dark:hover:bg-white/10"
            >
                Switch account
            </button>
            <button
                onClick={() => {
                    setDrawerOpen(false);
                    handleLogout();
                }}
                className="rounded px-3 py-2 text-left text-royal-auburn hover:bg-black/5 dark:hover:bg-white/10"
            >
                Sign out
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* Public-only drawer content */}
            <p className="px-1 text-sm text-black/60 dark:text-white/70">Welcome to RoyalNet</p>
            <button
                onClick={() => {
                    setDrawerOpen(false);
                    navigate('/signin')
                }}
                className="w-full rounded bg-royal-purple px-3 py-2 text-white hover:bg-royal-blue"
            >
                Sign in
            </button>
          </div>
        )}
      </div>

      {/* Drawer scrim */}
      {drawerOpen && (
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          onKeyDown={(e) => e.key === 'Escape' && setDrawerOpen(false)}
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/40 md:hidden focus:outline-none w-full h-full"
        />
      )}
    </>
  );
}