import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import FeedPage from './pages/FeedPage'
import { api } from '@/lib/api'
import {LinkNetLogo2} from "@/components/linknet-logo_2";
import {Button} from "@/components/ui/button";

export default function Home() {
  const [status, setStatus] = useState<'checking' | 'authed' | 'unauth'>('checking')
  const [user, setUser] = useState<any>(null)
  const navigate = useNavigate()

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const r = await api('/auth/me')
        if (!mounted) return
        if (r.ok) { setUser(await r.json()); setStatus('authed') }
        else setStatus('unauth')
      } catch {
        if (mounted) setStatus('unauth')
      }
    })()
    return () => { mounted = false }
  }, [])

  const isAuthed = status === 'authed'

  return (
    <>
      <Navbar isAuthed={isAuthed} />
      {isAuthed ? (
        <FeedPage />
      ) : (
          <main className="flex items-center justify-center p-6" >
            {/*<div className="mx-auto max-w-7xl px-4 py-12">
              <div className="grid items-center gap-8 md:grid-cols-2">
                <div>
                  <h1 className="mb-4 text-3xl font-bold leading-tight text-royal-blue dark:text-royal-orange md:text-4xl">Build your network with style</h1>
                  <p className="mb-6 text-black/70 dark:text-white/70">RoyalNet connects you with your people. Share updates, exchange messages, explore feeds, join groups, and grow opportunities.</p>
                  <div className="flex flex-wrap gap-3">
                    <button onClick={() => navigate('/signin')} className="rounded-lg bg-royal-purple px-5 py-2.5 font-medium text-white hover:bg-royal-blue">Sign in</button>
                    <button onClick={() => navigate('/signin')} className="rounded-lg border border-black/10 px-5 py-2.5 font-medium hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10">Create account</button>
                  </div>
                </div>
                <div className="h-56 rounded-2xl bg-gradient-to-br from-royal-blue-dark via-royal-purple-dark to-black shadow-card dark:from-royal-purple dark:via-royal-orange dark:to-white md:h-72" />
              </div>
            </div>*/}

            <div className="max-w-2xl w-full text-center space-y-8">
              <div className="space-y-4">
                <div className="flex justify-center">
                  <LinkNetLogo2 size="xl" />
                </div>
                <h1 className="text-5xl font-bold bg-gradient-to-r from-royal-auburn via-royal-purple to-royal-blue dark:from-royal-orange dark:via-royal-auburn dark:to-yellow-light bg-clip-text text-transparent">
                  Welcome to LinkNet
                </h1>
                {/* </CHANGE> */}
                <p className="text-xl text-royal-blue-dark/70 dark:text-white/70 text-muted-foreground leading-relaxed">
                  LinkNet connects you with your people. Share updates, exchange messages, explore feeds, join groups, and grow opportunities.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                    asChild
                    size="lg"
                    className="bg-gradient-to-r from-royal-auburn to-royal-purple hover:from-royal-auburn-dark hover:to-royal-purple-dark text-white shadow-lg shadow-royal-purple/30"
                >
                  <a href="/signin">Sign in</a>
                </Button>
                <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="border-royal-blue text-royal-blue hover:bg-royal-purple hover:text-white bg-transparent dark:border-royal-orange dark:text-royal-orange dark:hover:bg-royal-auburn dark:hover:text-white bg-transparent"
                >
                  <a href="/signin">Create account</a>
                </Button>
              </div>

              {/*<div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8">
                <div className="space-y-2 p-4 rounded-lg border border-royal-blue/30 bg-gradient-to-br from-royal-blue/10 to-transparent hover:border-royal-blue/50 transition-colors">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-royal-blue to-royal-purple mx-auto shadow-md">
                    <span className="text-2xl">💬</span>
                  </div>
                  <h3 className="font-semibold text-foreground">Smart Messaging</h3>
                  <p className="text-sm text-muted-foreground">
                    Separate channels for normal chats, dating, and group conversations
                  </p>
                </div>
                <div className="space-y-2 p-4 rounded-lg border border-royal-green/30 bg-gradient-to-br from-royal-green/10 to-transparent hover:border-royal-green/50 transition-colors">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-royal-green to-royal-blue mx-auto shadow-md">
                    <span className="text-2xl">🛍️</span>
                  </div>
                  <h3 className="font-semibold text-foreground">Local Marketplace</h3>
                  <p className="text-sm text-muted-foreground">Buy and sell items with peers in your local community</p>
                </div>
                <div className="space-y-2 p-4 rounded-lg border border-royal-orange/30 bg-gradient-to-br from-royal-orange/10 to-transparent hover:border-royal-orange/50 transition-colors">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-royal-orange to-yellow mx-auto shadow-md">
                    <span className="text-2xl">👥</span>
                  </div>
                  <h3 className="font-semibold text-foreground">Community Feed</h3>
                  <p className="text-sm text-muted-foreground">
                    Share updates, photos, and connect with like-minded individuals
                  </p>
                </div>
              </div>*/}
            </div>
          </main>
      )}
    </>
  )
}