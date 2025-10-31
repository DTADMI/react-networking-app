export async function api(path, options = {}) {
    const res = await fetch(`${import.meta.env.VITE_API_BASE}${path}`, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
        ...options,
    })
    return res
}