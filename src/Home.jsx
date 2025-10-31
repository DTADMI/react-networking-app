import Navbar from './components/Navbar'

export default function Home() {
  return (
      <div className="min-h-screen">
        <Navbar isAuthed />
        <section className="mx-auto max-w-7xl px-4 py-12">
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <h1 className="mb-4 text-3xl font-bold leading-tight text-royal-blue dark:text-royal-gold md:text-4xl">Build your network with style</h1>
              <p className="mb-6 text-black/70 dark:text-white/70">RoyalNet connects you with professionals. Share updates, exchange messages, and grow opportunities.</p>
              <div className="flex flex-wrap gap-3">
                <button className="rounded-lg bg-royal-purple px-5 py-2.5 font-medium text-white hover:bg-royal-blue">New Post</button>
                <button className="rounded-lg border border-black/10 px-5 py-2.5 font-medium hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10">Invite Friends</button>
              </div>
            </div>
            <div className="h-56 rounded-2xl bg-gradient-to-br from-royal-purple via-royal-orange to-royal-gold shadow-card md:h-72" />
          </div>
        </section>
      </div>
  )
}