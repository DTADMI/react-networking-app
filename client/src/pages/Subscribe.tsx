import { useState } from 'react'
import { useApiQuery } from '@/lib/query'
import { api } from '@/lib/api'

type Plan = 'weekly'|'monthly'|'yearly'|'life'

export default function Subscribe() {
  const { data, refetch, isFetching } = useApiQuery<{ subscribed: boolean; subscription: { plan: Plan; status: string } | null }>(['subscription'], '/api/subscriptions/me')
  const [busy, setBusy] = useState<Plan | null>(null)
  const [error, setError] = useState<string | null>(null)

  const plans: { id: Plan; title: string; price: string; desc: string }[] = [
    { id: 'weekly', title: 'Weekly', price: '$2.49 / wk', desc: 'Try it out and support development.' },
    { id: 'monthly', title: 'Monthly', price: '$6.99 / mo', desc: 'Most popular. Cancel anytime.' },
    { id: 'yearly', title: 'Yearly', price: '$49.99 / yr', desc: 'Best value. Two months free.' },
    { id: 'life', title: 'Lifetime', price: '$149 one‑time', desc: 'Pay once. Support us forever.' },
  ]

  async function checkout(plan: Plan) {
    try {
      setBusy(plan)
      setError(null)
      const r = await api('/api/subscriptions/checkout', { method: 'POST', body: JSON.stringify({ plan }) })
      if (!r.ok) throw new Error(await r.text())
      await refetch()
    } catch (e: any) {
      setError(e?.message || 'Could not start subscription')
    } finally {
      setBusy(null)
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h2 className="mb-2 text-2xl font-semibold text-royal-blue dark:text-royal-gold">Subscribe</h2>
      <p className="mb-6 text-sm opacity-80">Unlock premium features like Video Polos and help keep the app independent. Cancel anytime.</p>

      {data?.subscribed && (
        <div className="mb-6 rounded border border-emerald-300/60 bg-emerald-50 p-3 text-emerald-900 dark:border-emerald-400/30 dark:bg-emerald-900/20 dark:text-emerald-200">
          You are subscribed{data.subscription?.plan ? ` (${data.subscription.plan})` : ''}. Thank you for your support!
        </div>
      )}

      {error && (
        <div className="mb-4 rounded border border-red-300/60 bg-red-50 p-3 text-red-900 dark:border-red-400/30 dark:bg-red-900/20 dark:text-red-200">{error}</div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map(p => (
          <div key={p.id} className="flex flex-col rounded-lg border border-black/10 bg-white p-4 shadow-card dark:border-white/10 dark:bg-base-black">
            <h3 className="mb-1 text-lg font-medium">{p.title}</h3>
            <div className="mb-2 text-2xl font-semibold">{p.price}</div>
            <p className="mb-4 text-sm opacity-80">{p.desc}</p>
            <button
              disabled={!!busy || isFetching}
              onClick={() => checkout(p.id)}
              className="mt-auto rounded bg-royal-blue px-3 py-2 text-white hover:opacity-90 disabled:opacity-60"
            >
              {busy === p.id ? 'Processing…' : data?.subscribed ? 'Manage' : 'Subscribe'}
            </button>
          </div>
        ))}
      </div>

      <p className="mt-6 text-xs opacity-70">Prices are illustrative for development. Payments are processed securely by your app store or provider when enabled.</p>
    </main>
  )
}
