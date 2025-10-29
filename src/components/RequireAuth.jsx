import { useEffect, useState } from "react";
import PropTypes from 'prop-types';
import { useLocation, Navigate } from "react-router-dom";
import { account } from "../lib/appwrite";

function RequireAuth({ children }) {
    const [status, setStatus] = useState("checking"); // "checking" | "authed" | "unauth";
    const [user, setUser] = useState(null);
    const [error, setError] = useState(null);

    const location = useLocation();
    /*function AuthSuccess() {
      const [user, setUser] = useState(null);
      const [error, setError] = useState(null);

      useEffect(() => {
        account.get()
            .then(setUser)
            .catch(setError);
      }, []);

      if (error) return <div>Error: {String(error.message || error)}</div>;
      if (!user) return <div>Loading…</div>;
      return <div>Welcome, {user.name || user.email}!</div>;
    }*/
    useEffect(() => {
        let mounted = true;
        (async () => {
            account.get()
                .then((user) => {
                    setUser(user)
                    if (mounted) setStatus("authed");
                })
                .catch((error) => {
                    setError(error)
                    if (mounted) setStatus("unauth");
                });
        })();
        return () => { mounted = false; };
    }, []);


    if (error) console.error(error);
    if (user) console.log(user);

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