import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {api} from "@/lib/api";

export type FeatureFlags = {
  ws_enabled: boolean
  ws_auth_required: boolean
  api_cache_enabled: boolean
  csp_report_only: boolean
  strict_rate_limits: boolean
}

const defaultFlags: FeatureFlags = {
  ws_enabled: true,
  ws_auth_required: true,
  api_cache_enabled: false,
  csp_report_only: true,
  strict_rate_limits: false,
}

function readBuildFlags(): Partial<FeatureFlags> {
  const e = import.meta.env as any
  const pick = (name: string) => {
    const v = e[name]
    if (v == null) return undefined
    const s = String(v).toLowerCase()
    return ['1', 'true', 'yes', 'on'].includes(s)
  }
  return {
    ws_enabled: pick('VITE_FLAG_WS_ENABLED'),
    ws_auth_required: pick('VITE_FLAG_WS_AUTH_REQUIRED'),
    api_cache_enabled: pick('VITE_FLAG_API_CACHE_ENABLED'),
    csp_report_only: pick('VITE_FLAG_CSP_REPORT_ONLY'),
    strict_rate_limits: pick('VITE_FLAG_STRICT_RATE_LIMITS'),
  }
}

const FlagsContext = createContext<FeatureFlags>(defaultFlags)

export function FlagsProvider({ children }: { children: React.ReactNode }) {
  const [flags, setFlags] = useState<FeatureFlags>(() => ({ ...defaultFlags, ...readBuildFlags() }))

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await api('/flags', { credentials: 'include' })
        if (!res.ok) return
        const remote = await res.json()
        if (!mounted) return
        setFlags(prev => ({ ...prev, ...remote }))
      } catch {
        // ignore
      }
    })()
    return () => { mounted = false }
  }, [])

  const value = useMemo(() => flags, [flags])
  return <FlagsContext.Provider value={value}>{children}</FlagsContext.Provider>
}

export function useFlags() {
  return useContext(FlagsContext)
}
