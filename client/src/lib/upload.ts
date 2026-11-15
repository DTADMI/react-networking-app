import { api } from './api'

export async function uploadFile(file: File) {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch((import.meta.env.VITE_API_BASE || '') + '/api/uploads', {
    method: 'POST',
    credentials: 'include',
    body: form,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || 'Upload failed')
  }
  return res.json() as Promise<{ id: string; url: string; size: number; mime: string }>
}
