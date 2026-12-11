'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AppShell } from '@/components/layout/nav'
import { api } from '@/lib/utils'

export default function ProfilePage() {
  return <AppShell title="Profile">{(user) => <Profile user={user} />}</AppShell>
}

function Profile({ user }: { user: any }) {
  const [items, setItems] = useState<any[]>([])
  useEffect(() => {
    api('/api/portfolio').then((d) => setItems(d.items)).catch(() => setItems([]))
  }, [])

  return (
    <>
      <div className="card space-y-1 text-sm">
        <p className="text-lg font-bold">{user.name}</p>
        <p className="text-brand-blue font-semibold">{user.profileId}</p>
        <p>{user.location} · {user.education} · {user.experienceYears} years</p>
        <p>{user.ratingAvg} ★ ({user.totalReviews} reviews)</p>
        <p>Skills: {(user.skills as string[]).join(', ') || '—'}</p>
        {user.bio && <p className="text-slate-500">{user.bio}</p>}
      </div>
      <div className="flex justify-between items-center">
        <p className="font-bold">Proof of work</p>
        <Link className="btn-light" href="/video-upload">Add</Link>
      </div>
      {items.length === 0 && <p className="text-sm text-slate-500">Nothing added yet.</p>}
      {items.map((item) => (
        <div key={item.id} className="card space-y-2">
          <p className="font-semibold">{item.title}</p>
          {item.mediaType === 'IMAGE' && item.mediaUrl.startsWith('data:image/') && <img src={item.mediaUrl} alt={item.title} className="rounded-xl w-full" />}
          {item.mediaType === 'VIDEO' && item.mediaUrl.startsWith('https://') && (
            <a href={item.mediaUrl} target="_blank" rel="noopener noreferrer" className="text-brand-blue text-sm font-semibold">Watch video</a>
          )}
          {item.description && <p className="text-sm text-slate-500">{item.description}</p>}
        </div>
      ))}
    </>
  )
}
