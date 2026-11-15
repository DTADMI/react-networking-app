import { useRef, useState } from 'react'
import { useApiMutation, useApiQuery } from '../lib/query'
import { uploadFile } from '../lib/upload'

type VideoMsg = {
  id: string
  type: 'video'
  mediaUrl?: string
  thumbnailUrl?: string | null
  nsfw?: boolean | null
  authorId: string
  createdAt?: unknown
  redacted?: boolean
}

export default function MessagesPage() {
  const params = new URLSearchParams(location.search)
  const initialTab = (params.get('tab') || 'video') as 'chats'|'rooms'|'dating'|'video'
  const [tab, setTab] = useState<'chats'|'rooms'|'dating'|'video'>(initialTab)
  const roomId = params.get('room') || 'general'

  // Subscription state
  const { data: sub } = useApiQuery<{ subscribed: boolean }>(['subscription'], '/api/subscriptions/me')

  // Video polos data (only when on tab 'video')
  const { data, refetch, isLoading } = useApiQuery<{ items: VideoMsg[] }>(['messages', roomId, 'video'], `/api/rooms/${roomId}/messages/video`, { enabled: tab === 'video' })
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const sendVideo = useApiMutation<any, { mediaUrl: string; thumbnailUrl?: string | null; consent: boolean; nsfw?: boolean }>(`/api/rooms/${roomId}/messages/video`, {
    onSuccess: () => refetch(),
  })

  const isSubscriber = !!sub?.subscribed

  async function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setBusy(true)
      const meta = await uploadFile(file)
      await sendVideo.mutateAsync({ mediaUrl: meta.url, consent: true })
      setError(null)
      if (inputRef.current) inputRef.current.value = ''
    } catch (err: any) {
      setError(err?.message || 'Failed to send video')
    } finally {
      setBusy(false)
    }
  }

  async function report(messageId: string) {
    try {
      await fetch((import.meta.env.VITE_API_BASE || '') + '/api/reports', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId, messageId, reason: 'other' }),
      })
      alert('Report submitted. Thank you.')
    } catch {
      alert('Could not submit report')
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h2 className="mb-4 text-2xl font-semibold text-royal-blue dark:text-royal-gold">Messages</h2>

      {/* Tabs for separate experiences */}
      <div role="tablist" aria-label="Messaging sections" className="mb-4 flex flex-wrap gap-2">
        {[
          { id: 'chats', label: 'Chats' },
          { id: 'rooms', label: 'Chat Rooms' },
          { id: 'dating', label: 'Dating' },
          { id: 'video', label: 'Video Polos' },
        ].map(t => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === (t.id as any)}
            className={`rounded px-3 py-2 text-sm ${tab === (t.id as any) ? 'bg-royal-blue text-white' : 'bg-white dark:bg-base-black border border-black/10 dark:border-white/10'}`}
            onClick={() => setTab(t.id as any)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Panels */}
      {tab === 'chats' && (
        <div className="rounded-xl border border-black/10 bg-white p-6 text-sm opacity-80 dark:border-white/10 dark:bg-base-black">Direct chats coming soon.</div>
      )}
      {tab === 'rooms' && (
        <div className="rounded-xl border border-black/10 bg-white p-6 text-sm opacity-80 dark:border-white/10 dark:bg-base-black">Rooms UI placeholder. Use ?room=general to switch the room context.</div>
      )}
      {tab === 'dating' && (
        <div className="rounded-xl border border-black/10 bg-white p-6 text-sm opacity-80 dark:border-white/10 dark:bg-base-black">Dating messages coming soon.</div>
      )}

      {tab === 'video' && (
        <div className="rounded-xl border border-black/10 bg-white p-4 shadow-card dark:border-white/10 dark:bg-base-black">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-sm opacity-80">Room: <code>{roomId}</code></div>
            {error && <div className="text-sm text-red-600">{error}</div>}
          </div>

          {!isSubscriber && (
            <div className="mb-4 rounded border border-amber-200 bg-amber-50 p-3 text-amber-900 dark:border-amber-300/20 dark:bg-amber-900/20 dark:text-amber-100">
              Support the app and unlock Video Polos uploads. <a className="underline" href="/subscribe">Subscribe</a>
            </div>
          )}

          {isSubscriber ? (
            <label className="mb-4 flex cursor-pointer items-center gap-3 rounded border border-dashed p-3 hover:bg-black/5 dark:hover:bg-white/5">
              <input ref={inputRef} type="file" accept="video/*" className="hidden" onChange={onPickFile} disabled={busy} />
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-royal-blue text-white">▶</span>
              <span className="text-sm">Tap to record/upload a short video</span>
            </label>
          ) : null}

          {isLoading ? (
            <div>Loading…</div>
          ) : (
            <ul className="space-y-4">
              {data?.items?.map(m => (
                <li key={m.id} className="rounded border border-black/10 p-3 dark:border-white/10">
                  {m.redacted ? (
                    <div className="flex items-center justify-between">
                      <div className="text-sm opacity-80">NSFW — hidden in SFW mode</div>
                      <button onClick={() => report(m.id)} className="text-xs underline">Report</button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <video src={m.mediaUrl} controls className="max-h-72 w-full rounded" preload="metadata" />
                      <button onClick={() => report(m.id)} className="shrink-0 text-xs underline">Report</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </main>
  )
}