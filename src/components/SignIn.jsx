import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {account} from "../lib/appwrite.js";
import {OAuthProvider} from "appwrite";
import googleLogo from "../../public/google2.png";

export default function SignIn() {
    const navigate = useNavigate();

    useEffect(() => {
        let mounted = true;
        account.get().then(() => {
            if (mounted) navigate("/", { replace: true });
        }).catch(() => {/* not logged in – stay on page */});
        return () => { mounted = false; };
    }, [navigate]);

    const signInWithGoogle = async () => {
        const successUrl = import.meta.env.VITE_OAUTH_SUCCESS_URL;
        const failureUrl = import.meta.env.VITE_OAUTH_FAILURE_URL;
        const okUrl = successUrl ?? `${window.location.origin}/auth/callback`;
        const errUrl = failureUrl ?? `${window.location.origin}/404`;


        // 1) Best effort: remove any existing Appwrite session so the user can switch
        try {
            await account.get(); /* session exists */
            await account.deleteSession('current');
        } catch {/* ignore if none */
        }
        /*const scopes = ['account', 'email', 'openid'];*/

        /*account.createOAuth2Session(
            OAuthProvider.Google, // or 'google'
            okUrl,
            errUrl/!*,
            scopes*!/
        ).then((user) => {
            console.log(user);
        }).catch (error => {
            console.error(error);
        });*/
        await account.createOAuth2Token(
            OAuthProvider.Google,
            okUrl,
            errUrl
        );
    };

    return (
        <main style={{padding: 24}}>
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '100vh',
                padding: '24px',
                textAlign: 'center'
            }}>
                <button
                    id="btn-siwg"
                    onClick={signInWithGoogle}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '10px 20px',
                        fontSize: '16px',
                        borderRadius: '4px',
                        border: '1px solid #ddd',
                        background: 'white',
                        cursor: 'pointer',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                        transition: 'all 0.2s ease'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)'}
                    onMouseOut={(e) => e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)'}
                >
                    <img src={googleLogo} alt="Google logo" style={{ width: '20px', height: '20px' }} />
                    <span>Sign in with Google</span>
                </button>
            </div>

        </main>
    )};