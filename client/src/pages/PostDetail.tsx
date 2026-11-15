import {useCallback, useEffect, useMemo, useRef, useState} from 'react'
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom'
import Navbar from '@/components/Navbar'
import { useApiQuery, useApiMutation, json } from '@/lib/query'
import { api } from '@/lib/api'

export type PostDetail = {
  id: string
  authorId: string
  content: string
  media?: Array<{ url: string; type?: string; alt?: string; caption?: string } | string>
  likes?: number
}

function normalizeMedia(media?: PostDetail['media']) {
  if (!media) return [] as Array<{ url: string; type?: string; alt?: string; caption?: string }>
  return media.map(item => 
    typeof item === 'string' ? { url: item } : item
  )
}

export default function PostDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [search, setSearch] = useSearchParams()
  const mediaIndexFromUrl = Math.max(0, parseInt(search.get('m') || '0', 10) || 0)

  const { data: post, status } = useApiQuery<PostDetail>(['post', id], `/posts/${id}`, { staleTime: 30_000 })
  const media = useMemo(() => normalizeMedia(post?.media), [post])
  const [active, setActive] = useState(mediaIndexFromUrl)
  useEffect(() => setActive(mediaIndexFromUrl), [mediaIndexFromUrl])

  // Comments
  type Comment = { id: string; authorId: string; content: string; likes?: number }
  const { data: commentsData, status: commentsStatus, refetch: refetchComments } = useApiQuery<{ items: Comment[] }>(['post', id, 'comments'], `/posts/${id}/comments`, { staleTime: 10_000 })
  const comments = commentsData?.items ?? []

  // Like post toggle
  const [liking, setLiking] = useState(false)
  const toggleLike = useCallback(async () => {
    if (!post) return
    try {
      setLiking(true)
      const endpoint = `/posts/${id}/like`
      // naive heuristic: if we had likes count and user like state, we'd use it. For now, just POST.
      await api(endpoint, { method: 'POST' })
    } catch {
      // try unlike in case it was already liked
      try { await api(`/posts/${id}/like`, { method: 'DELETE' }) } catch {}
    } finally {
      setLiking(false)
    }
  }, [id, post])

  // Add comment
  const [newComment, setNewComment] = useState('')
  const addComment = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return
    const body = { content: newComment.trim() }
    await json(`/posts/${id}/comments`, { method: 'POST', body: JSON.stringify(body) })
    setNewComment('')
    refetchComments()
  }, [id, newComment, refetchComments])

  // Like comment
  const likeComment = useCallback(async (commentId: string) => {
    try {
      await api(`/comments/${commentId}/like`, { method: 'POST' })
    } catch {
      try { await api(`/comments/${commentId}/like`, { method: 'DELETE' }) } catch {}
    } finally {
      refetchComments()
    }
  }, [refetchComments])

  // Navigate media via keyboard
  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!media.length) return
    if (e.key === 'ArrowRight') {
      const next = Math.min(media.length - 1, active + 1)
      setSearch({ m: String(next) }, { replace: true })
    } else if (e.key === 'ArrowLeft') {
      const prev = Math.max(0, active - 1)
      setSearch({ m: String(prev) }, { replace: true })
    } else if (e.key === 'Home') {
      setSearch({ m: '0' }, { replace: true })
    } else if (e.key === 'End') {
      setSearch({ m: String(media.length - 1) }, { replace: true })
    }
  }, [active, media.length, setSearch])

  if (status === 'pending') {
    return (
      <div className="min-h-screen">
        <Navbar isAuthed={true} />
        <main className="mx-auto max-w-5xl px-4 py-8">Loading…</main>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="min-h-screen">
        <Navbar isAuthed={true} />
        <main className="mx-auto max-w-5xl px-4 py-8">Post not found.</main>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Navbar isAuthed={true} />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <nav className="mb-4 text-sm text-black/60 dark:text-white/60">
          <Link to="/feed" className="underline">← Back to Feed</Link>
        </nav>

        <article aria-labelledby="post-title" className="rounded-xl border border-black/10 bg-white p-4 shadow-card dark:border-white/10 dark:bg-base-black">
          <header className="mb-3">
            <h1 id="post-title" className="text-xl font-semibold">Post by {post.authorId}</h1>
          </header>

          <p className="whitespace-pre-wrap text-sm">{post.content}</p>

          {/* Gallery: thumbnails above, legend below; navigation via URL param m */}
          {media.length > 0 && (
            <section aria-label="Media gallery" className="mt-4">
              {/* Thumbnails */}
              <ul className="mb-3 flex flex-wrap gap-2" role="list">
                {media.map((m, i) => (
                  <li key={i} className="w-20">
                    <Link to={`/post/${post.id}?m=${i}`} aria-label={`Open media ${i+1} of ${media.length}`}>
                      {/* images default; simple thumbnail */}
                      <img src={m.url} alt={m.alt || ''} className={`h-20 w-20 rounded object-cover ring-2 ${i===active? 'ring-royal-purple': 'ring-transparent'}`} />
                    </Link>
                  </li>
                ))}
              </ul>

              {/* Active media */}
              <div
                role="region"
                aria-roledescription="media viewer"
                aria-label={`Media ${active+1} of ${media.length}`}
                tabIndex={0}
                onKeyDown={onKeyDown}
                className="relative overflow-hidden rounded border border-black/10 bg-black/5 p-2 dark:border-white/10 dark:bg-white/5"
              >
                {(() => {
                  const m = media[active]
                  if (!m) return null
                  const mediaItem = typeof m === 'string' ? { url: m } : m
                  const type = mediaItem.type || ''
                  if (type.startsWith('video') || /\.(mp4|webm|ogg)$/i.test(m.url)) {
                    return <video controls className="mx-auto max-h-[60vh] w-full rounded" src={m.url} />
                  } else if (type.startsWith('audio') || /\.(mp3|wav|ogg)$/i.test(m.url)) {
                    return <audio controls className="w-full" src={m.url} />
                  } else if (/\.(gif)$/i.test(m.url)) {
                    return <img className="mx-auto max-h-[60vh] w-auto rounded" src={m.url} alt={m.alt || ''} />
                  } else if (/\.(txt)$/i.test(m.url)) {
                    return <iframe title="text" className="h-[60vh] w-full rounded bg-white" src={m.url} />
                  }
                  return <img className="mx-auto max-h-[60vh] w-auto rounded" src={m.url} alt={m.alt || ''} />
                })()}
              </div>
              {/* Legend / description */}
              <figcaption className="mt-2 text-sm text-black/60 dark:text-white/60">
                {media[active]?.caption || media[active]?.alt || 'Media'}
              </figcaption>
            </section>
          )}

          {/* Post actions */}
          <div className="mt-4 flex items-center gap-3">
            <button onClick={toggleLike} disabled={liking} className="rounded bg-royal-purple px-3 py-1 text-white disabled:opacity-60">{liking? '…' : 'Like/Unlike'}</button>
            <span className="text-xs text-black/50 dark:text-white/50">{post.likes ?? 0} likes</span>
          </div>
        </article>

        {/* Comments */}
        <section className="mt-6" aria-labelledby="comments-title">
          <h2 id="comments-title" className="mb-2 text-lg font-semibold">Comments</h2>
          <form onSubmit={addComment} className="mb-3 flex gap-2">
            <input
              aria-label="Add a comment"
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              className="flex-1 rounded border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-royal-blue dark:border-white/10 dark:bg-base-black"
              placeholder="Write a comment…"
            />
            <button type="submit" className="rounded bg-royal-green px-3 py-2 text-white">Comment</button>
          </form>

          {commentsStatus === 'pending' && <div>Loading comments…</div>}
          <ul role="list" className="space-y-3">
            {comments.map(c => (
              <li key={c.id} className="rounded border border-black/10 bg-white p-3 text-sm dark:border-white/10 dark:bg-base-black">
                <div className="mb-1 text-xs text-black/60 dark:text-white/60">{c.authorId}</div>
                <div className="whitespace-pre-wrap">{c.content}</div>
                <div className="mt-2 flex items-center gap-3">
                  <button onClick={() => likeComment(c.id)} className="rounded bg-royal-purple px-2 py-1 text-xs text-white">Like/Unlike</button>
                  <span className="text-[11px] text-black/50 dark:text-white/50">{c.likes ?? 0} likes</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  )
}
