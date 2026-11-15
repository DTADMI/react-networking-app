export type FeatureFlags = {
  ws_enabled: boolean;
  ws_auth_required: boolean;
  api_cache_enabled: boolean;
  csp_report_only: boolean;
  strict_rate_limits: boolean;
};

function envBool(name: string, def = false): boolean {
  const v = process.env[name];
  if (v == null) return def;
  return ['1', 'true', 'yes', 'on'].includes(String(v).toLowerCase());
}

let cached: FeatureFlags | null = null;

export function getFlags(): FeatureFlags {
  // Simple memoization; can be made dynamic if you plan to toggle at runtime
  if (cached) return cached;
  cached = {
    ws_enabled: envBool('FEATURE_WS_ENABLED', true),
    ws_auth_required: envBool('FEATURE_WS_AUTH_REQUIRED', true),
    api_cache_enabled: envBool('FEATURE_API_CACHE_ENABLED', false),
    csp_report_only: envBool('FEATURE_CSP_REPORT_ONLY', true),
    strict_rate_limits: envBool('FEATURE_STRICT_RATE_LIMITS', false),
  };
  return cached;
}
