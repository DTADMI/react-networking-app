export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-4 text-center">
      <div className="rounded-full bg-royal-purple/10 p-6">
        <span className="text-5xl">🛰️</span>
      </div>
      <h1 className="mt-6 text-4xl font-bold text-royal-blue dark:text-royal-gold">404</h1>
      <p className="mt-2 text-black/70 dark:text-white/70">The page you’re looking for has gone rogue.</p>
      <a href="/" className="mt-6 inline-flex items-center rounded-lg bg-royal-purple px-4 py-2 font-medium text-white hover:bg-royal-blue">Return Home</a>
    </main>
  )
}