import { Link } from 'react-router-dom';
import { useApiQuery } from '@/lib/query';
import { useTranslation } from 'react-i18next';

export type PostItem = {
  id: string;
  authorId: string;
  content: string;
  media?: string[];
  likes?: number;
};

export default function FeedPage() {
  const { t } = useTranslation();
  const { data, status, error } = useApiQuery<{ items: PostItem[] }>(['feed'], '/posts/feed', {
    staleTime: 15_000,
  });

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h2 className="mb-4 text-2xl font-semibold text-royal-blue dark:text-royal-gold">{t('feed.title')}</h2>
      <div className="space-y-4">
        {status === 'pending' && (
          <div className="rounded-xl border border-black/10 bg-white p-4 shadow-card dark:border-white/10 dark:bg-base-black">{t('feed.loading')}</div>
        )}
        {status === 'error' && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200">
            {(error as Error)?.message || t('feed.error')}
          </div>
        )}
        {status === 'success' && data?.items?.length === 0 && (
          <div className="rounded-xl border border-black/10 bg-white p-4 text-black/70 shadow-card dark:border-white/10 dark:bg-base-black dark:text-white/70">
            {t('feed.empty')}
          </div>
        )}
        {status === 'success' && data?.items?.map((p) => (
          <article key={p.id} className="rounded-xl border border-black/10 bg-white p-4 shadow-card dark:border-white/10 dark:bg-base-black">
            <div className="mb-2 text-sm text-black/60 dark:text-white/60">{t('feed.by', { author: p.authorId })}</div>
            <div className="whitespace-pre-wrap text-sm">{p.content}</div>
            {p.media?.length ? (
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {p.media.slice(0, 4).map((m, i) => (
                  <img key={i} src={m} alt="" className="h-32 w-full rounded object-cover" />
                ))}
              </div>
            ) : null}
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-black/50 dark:text-white/50">{t('feed.likes', { count: p.likes ?? 0 })}</span>
              <Link to={`/post/${p.id}`} className="text-sm text-royal-blue underline dark:text-royal-gold">{t('feed.open')}</Link>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}