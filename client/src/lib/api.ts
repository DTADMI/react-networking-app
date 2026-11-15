export async function api(path: string, options: RequestInit = {}): Promise<Response> {
  // Get base URL from environment or use empty string
  let base = (import.meta.env.VITE_API_BASE as string | undefined) || '';
  console.log('API Base:', base);
  // Remove any trailing slashes from base
  base = base.replace(/\/+$/, '');

  // Remove any leading slashes from path
  const cleanPath = path.replace(/^\/+/, '');

  // Construct the final URL
  let url: string;

 /* // In development, we use Vite's proxy which handles the /api prefix
  if (import.meta.env.DEV) {
    // If the path already starts with /api, use it as is
    if (path.startsWith('/api/')) {
      url = `/${cleanPath}`;
    } else {
      // Otherwise, add /api prefix
      url = `/api/${cleanPath}`;
    }
  } else {
    // In production, use the full base URL
    url = base ? `${base}/${cleanPath}` : `/${cleanPath}`;
  }*/
  url = base ? `${base}/${cleanPath}` : `/${cleanPath}`;

  // Clean up any double slashes that might have been created
  url = url.replace(/([^:]\/)\/+/g, '$1');

  console.log('API Request:', { url, method: options.method || 'GET' });

  const res = await fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });

  if (!res.ok) {
    const error = await res.text().catch(() => 'Unknown error');
    console.error('API Error:', { url, status: res.status, error });
  }

  return res;
}