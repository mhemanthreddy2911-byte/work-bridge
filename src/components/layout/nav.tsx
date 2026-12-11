'use client'

import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { Briefcase, ClipboardList, CreditCard, Home, LogOut, MessageCircle } from 'lucide-react'
import { api, cn } from '@/lib/utils'

const NAV = [
  { href: '/home', label: 'Home', icon: Home },
  { href: '/get-work', label: 'Jobs', icon: Briefcase },
  { href: '/bookings', label: 'Bookings', icon: ClipboardList },
  { href: '/chat', label: 'Chat', icon: MessageCircle },
  { href: '/wallet', label: 'Wallet', icon: CreditCard },
]

// Header, bottom navigation and sign-in check shared by every signed-in page.
export function AppShell({ title, children }: { title: string; children: (user: any, reload: () => void) => React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<any>(null)
  const [error, setError] = useState('')

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    window.location.href = '/login'
  }, [])

  const reload = useCallback(() => {
    fetch('/api/auth/me')
      .then(async (res) => {
        // An expired cookie must be cleared, otherwise it keeps looking signed in.
        if (res.status === 401) return logout()
        if (!res.ok) throw new Error()
        setUser((await res.json()).user)
      })
      .catch(() => setError('Could not reach the server. Please refresh.'))
  }, [logout])

  useEffect(reload, [reload])

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24">
      <header className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-brand-blue text-white shadow-md">
        <Link href="/home" className="font-bold">WorkBridge</Link>
        <div className="flex items-center gap-2">
          {user && <Link href="/profile" className="px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">{user.profileId}</Link>}
          <button onClick={logout} aria-label="Log out" className="p-2 rounded-lg bg-white/15"><LogOut className="w-4 h-4" /></button>
        </div>
      </header>
      <main className="max-w-xl mx-auto px-4 py-4 space-y-4">
        <h1 className="text-xl font-bold">{title}</h1>
        {error && <p className="notice">{error}</p>}
        {user ? children(user, reload) : !error && <p className="text-slate-500 text-sm">Loading…</p>}
      </main>
      <nav className="fixed bottom-0 inset-x-0 h-16 bg-slate-900 flex justify-center z-40">
        <div className="flex w-full max-w-md justify-around items-center">
          {NAV.map((item) => (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
              className={cn('flex flex-col items-center gap-1 px-3 py-2 rounded-xl text-xs', pathname === item.href ? 'bg-emerald-600 text-white' : 'text-slate-400')}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
