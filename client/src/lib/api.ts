export async function api(path: string, options: RequestInit = {}): Promise<Response> {
  const base = (import.meta.env.VITE_API_BASE as string | undefined) || '';
  const url = `${base}${path}`;
  const res = await fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  })
  return res;
}