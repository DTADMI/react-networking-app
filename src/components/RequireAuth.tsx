import { ReactNode, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Navigate, useLocation } from 'react-router-dom';
import { api } from '@/lib/api';
import Spinner from "../pages/Spinner";

interface RequireAuthProps {
  children: ReactNode;
}

RequireAuth.propTypes = {
    children: PropTypes.node.isRequired
};

export default function RequireAuth({ children }: RequireAuthProps) {
  const [status, setStatus] = useState('checking') // checking | authed | unauth
  const location = useLocation()

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const r = await api('/auth/me')
        if (!mounted) return
        setStatus(r.ok ? 'authed' : 'unauth')
      } catch {
        if (mounted) setStatus('unauth')
      }
    })()
    return () => { mounted = false }
  }, [])

  if (status === 'checking') return <div className="p-6 text-sm opacity-70"><Spinner /></div>
  if (status === 'unauth') return <Navigate to="/signin" replace state={{ from: location }} />
  return children
}