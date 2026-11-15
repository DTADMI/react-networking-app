import { useEffect, useState } from 'react'
import { api } from '../lib/api'

type Prefs = { contentMode: 'sfw'|'nsfw'; autoBlurNSFW: boolean }

export default function Settings() {
  const [prefs, setPrefs] = useState<Prefs>({ contentMode: 'sfw', autoBlurNSFW: true })
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    ;(async () => {
      try {
        const res = await api('/api/users/me/preferences')
        const data = await res.json()
        setPrefs(data)
      } catch (e: any) {
        setError('Could not load preferences')
      }
    })()
  }, [])

  async function save() {
    try {
      setSaved(false)
      await api('/api/users/me/preferences', { method: 'PUT', body: JSON.stringify(prefs) })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (e: any) {
      setError('Failed to save')
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h2 className="mb-4 text-2xl font-semibold text-royal-blue dark:text-royal-gold">Settings</h2>
      <div className="rounded-xl border border-black/10 bg-white p-4 shadow-card dark:border-white/10 dark:bg-base-black">
        <h3 className="mb-2 text-lg font-medium">Content preferences</h3>
        <div className="mb-3 flex gap-4">
          <label className="flex items-center gap-2">
            <input type="radio" name="mode" checked={prefs.contentMode==='sfw'} onChange={() => setPrefs(p => ({ ...p, contentMode: 'sfw' }))} />
            <span>SFW (Safe For Work)</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="mode" checked={prefs.contentMode==='nsfw'} onChange={() => setPrefs(p => ({ ...p, contentMode: 'nsfw' }))} />
            <span>NSFW allowed</span>
          </label>
        </div>
        <label className="mb-6 flex items-center gap-2">
          <input type="checkbox" checked={prefs.autoBlurNSFW} onChange={e => setPrefs(p => ({ ...p, autoBlurNSFW: e.target.checked }))} />
          <span>Blur thumbnails for NSFW videos</span>
        </label>

        <h3 className="mb-2 text-lg font-medium">Device & media</h3>
        <p className="mb-4 text-sm opacity-80">Your browser will ask permission the first time you record. Tip: record in <strong>landscape</strong> for the best experience.</p>
        <ul className="mb-6 list-disc pl-6 text-sm opacity-80">
          <li>Prefer HEVC/H.265 or VP9 for smaller file sizes when available</li>
          <li>Auto-download on Wi‑Fi only (handled by your OS/browser)</li>
          <li>We cap uploads at 50MB per video for cost and performance</li>
        </ul>

        <div className="flex items-center gap-3">
          <button onClick={save} className="rounded bg-royal-blue px-4 py-2 text-white hover:opacity-90">Save</button>
          {saved && <span className="text-sm text-emerald-600">Saved</span>}
          {error && <span className="text-sm text-red-600">{error}</span>}
        </div>
      </div>
    </main>
  )
}