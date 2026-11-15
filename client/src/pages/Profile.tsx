import { useNavigate } from 'react-router-dom'
import { useApiQuery } from '@/lib/query'

export default function Profile() {
  const navigate = useNavigate()
  const { data: sub } = useApiQuery<{ subscribed: boolean; subscription?: { plan?: 'weekly'|'monthly'|'yearly'|'life'; status?: string } | null }>(['subscription'], '/api/subscriptions/me')

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h2 className="mb-4 text-2xl font-semibold text-royal-blue dark:text-royal-gold">Profile</h2>

      {/* Support the app / Subscription section */}
      <section className="mb-6 rounded-xl border border-black/10 bg-white p-4 shadow-card dark:border-white/10 dark:bg-base-black">
        <h3 className="mb-2 text-lg font-medium">Support the app</h3>
        {sub?.subscribed ? (
          <div className="mb-3 text-sm opacity-80">Thank you for subscribing{sub?.subscription?.plan ? ` (${sub.subscription.plan})` : ''}!</div>
        ) : (
          <div className="mb-3 text-sm opacity-80">Subscribe to unlock premium features like Video Polos and more.</div>
        )}
        <button onClick={() => navigate('/subscribe')} className="rounded bg-royal-blue px-4 py-2 text-white hover:opacity-90">
          {sub?.subscribed ? 'Manage subscription' : 'Subscribe'}
        </button>
      </section>

      {/* TODO: Avatar, bio, interests, photos */}
      <div className="rounded-xl border border-black/10 bg-white p-4 shadow-card dark:border-white/10 dark:bg-base-black">Profile placeholder</div>
    </main>
  )
}