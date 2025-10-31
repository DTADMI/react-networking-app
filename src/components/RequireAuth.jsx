import { useEffect, useState } from "react";
import PropTypes from 'prop-types';
import { useLocation, Navigate } from "react-router-dom";

function RequireAuth({ children }) {
    const [status, setStatus] = useState("checking"); // "checking" | "authed" | "unauth";
    const location = useLocation();

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                const res = await fetch(`${import.meta.env.VITE_API_BASE}/auth/me`, { credentials: 'include' });
                if (res.ok) {
                    if (mounted) setStatus('authed');
                }  else {
                    if (mounted) setStatus('unauth');
                }
            } catch (e) {
                if (mounted) setStatus('unauth');
                console.error(e);
            }
        })();
        return () => { mounted = false; };
    }, []);



    if (status === "checking") {
        return <div style={{ padding: 24 }}>Checking session…</div>;
    }

    if (status === "unauth") {
        // send user to sign-in, and remember where they wanted to go
        return <Navigate to="/signin" replace state={{ from: location }} />;
    }

    return children;
}

RequireAuth.propTypes = {
    children: PropTypes.node.isRequired
};

export default RequireAuth;