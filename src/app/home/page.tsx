'use client'

import Link from 'next/link'
import { AppShell } from '@/components/layout/nav'
import { api, formatCurrency } from '@/lib/utils'

const LINKS = [
  { href: '/get-work', title: 'Get Work', text: 'Browse open jobs and apply' },
  { href: '/give-work', title: 'Give Work', text: 'Post jobs and hire workers' },
  { href: '/calling', title: 'Call by Profile ID', text: 'Send a call request without sharing numbers' },
  { href: '/video-upload', title: 'Add proof of work', text: 'Photos, video links and work logs' },
  { href: '/ai-agent', title: 'Assistant', text: 'Ask for jobs, workers or your balance' },
]

export default function HomePage() {
  return (
    <AppShell title="Home">
      {(user, reload) => (
        <>
          <div className="card">
            <p className="text-lg font-bold">{user.name}</p>
            <p className="text-sm text-slate-500">{formatCurrency(user.wallet?.availableBalance)} available · {user.ratingAvg} ★ ({user.totalReviews})</p>
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={user.isAvailableNow} onChange={(e) => api('/api/users', { isAvailableNow: e.target.checked }, 'PATCH').then(reload)} />
              I am available for work now
            </label>
          </div>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="card block hover:shadow-md">
              <p className="font-bold">{l.title}</p>
              <p className="text-sm text-slate-500">{l.text}</p>
            </Link>
          ))}
        </>
      )}
    </AppShell>
  )
}
