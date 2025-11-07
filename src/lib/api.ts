export async function api(path: string, options: RequestInit = {}): Promise<Response> {
  const res = await fetch(`${import.meta.env.VITE_API_BASE}${path}` as string, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  })
  return res;
}