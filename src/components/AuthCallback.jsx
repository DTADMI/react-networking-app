import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { account } from "../lib/appwrite";

export default function AuthCallback() {
    const navigate = useNavigate();
    const { search } = useLocation();
    const [message, setMessage] = useState("Finalizing sign-in…");

    useEffect(() => {
        const params = new URLSearchParams(search);
        const userId = params.get("userId");
        const secret = params.get("secret");

        if (!userId || !secret) {
            // Missing params → treat as failure
            navigate("/404", { replace: true });
            return;
        }

        let cancelled = false;
        (async () => {
            try {
                setMessage("Creating session…");
                await account.createSession(userId, secret);
                if (!cancelled) navigate("/", { replace: true });
            } catch (e) {
                console.error("OAuth token exchange failed", e);
                if (!cancelled) navigate("/404", { replace: true });
            }
        })();
        return () => { cancelled = true; };
    }, [navigate, search]);

    return <div style={{ padding: 24 }}>{message}</div>;
}