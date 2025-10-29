import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { account } from "../lib/appwrite";

export default function Navbar() {
    const [open, setOpen] = useState(false);
    const [user, setUser] = useState(null);
    const menuRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                const u = await account.get();
                if (mounted) setUser(u);
            } catch {
                // not logged in (but Home is protected by RequireAuth anyway)
            }
        })();
        return () => { mounted = false; };
    }, []);

    // Close dropdown when clicking outside
    useEffect(() => {
        function onDocClick(e) {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setOpen(false);
            }
        }
        document.addEventListener("click", onDocClick);
        return () => document.removeEventListener("click", onDocClick);
    }, []);

    const handleLogout = async () => {
        try {
            await account.deleteSession("current");
        } finally {
            navigate("/signin", { replace: true });
        }
    };

    // Basic avatar fallback (initials)
    const initials = user?.name?.trim()?.split(/\s+/).map(s => s[0]).join("")?.toUpperCase()?.slice(0,2) || "U";
    //const photoUrl = `${import.meta.env.VITE_APPWRITE_ENDPOINT}/avatars/initials?name=${encodeURIComponent(user?.name || 'User')}`;

    return (
        <header className="w-full border-b border-[#eee] bg-white">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
                {/* Left: Brand */}
                <div className="flex items-center gap-2">
                    <NavLink to="/" className="text-xl font-semibold text-[#2D2D31]">MyApp</NavLink>
                </div>

                {/* Center: Main nav links (future pages welcome) */}
                <nav className="hidden gap-6 md:flex">
                    <NavLink to="/" className={({isActive}) => `text-sm ${isActive ? 'text-[#FD366E]' : 'text-[#444]'}`}>Home</NavLink>
                    <NavLink to="/feed" className="text-sm text-[#444]">Feed</NavLink>
                    <NavLink to="/messages" className="text-sm text-[#444]">Messages</NavLink>
                    <NavLink to="/settings" className="text-sm text-[#444]">Settings</NavLink>
                </nav>

                {/* Right: Profile dropdown */}
                <div className="relative" ref={menuRef}>
                    <button
                        aria-haspopup="menu"
                        aria-expanded={open}
                        onClick={() => setOpen(v => !v)}
                        className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-[#ddd] bg-[#f8f8f8] text-[#2D2D31]"
                        title={user?.email || "Profile"}
                    >
                        {/* <img src={photoUrl} alt="Profile" className="h-full w-full object-cover" /> */}
                        <span className="text-xs font-semibold">{initials}</span>
                    </button>

                    {open && (
                        <div
                            role="menu"
                            className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-md border border-[#eee] bg-white shadow-md"
                        >
                            <div className="border-b border-[#f2f2f2] px-3 py-2 text-sm text-[#666]">
                                {user?.name || user?.email || "User"}
                            </div>
                            <button
                                role="menuitem"
                                onClick={() => { setOpen(false); navigate('/profile'); }}
                                className="block w-full px-3 py-2 text-left text-sm hover:bg-[#f9f9f9]"
                            >
                                Profile
                            </button>
                            <button
                                role="menuitem"
                                onClick={() => { setOpen(false); navigate('/settings'); }}
                                className="block w-full px-3 py-2 text-left text-sm hover:bg-[#f9f9f9]"
                            >
                                Parameters
                            </button>
                            <button
                                role="menuitem"
                                onClick={handleLogout}
                                className="block w-full px-3 py-2 text-left text-sm text-[#c62828] hover:bg-[#fff0f0]"
                            >
                                Sign out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}