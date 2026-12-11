'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { AppShell } from '@/components/layout/nav'
import { api, formatCurrency } from '@/lib/utils'

export default function BookingsPage() {
  return <AppShell title="Bookings">{(user) => <Bookings userId={user.id} />}</AppShell>
}

function Bookings({ userId }: { userId: string }) {
  const [bookings, setBookings] = useState<any[] | null>(null)
  const [notice, setNotice] = useState('')

  const load = useCallback(() => api('/api/bookings').then((d) => setBookings(d.bookings)).catch((e) => setNotice(e.message)), [])
  useEffect(() => { load() }, [load])

  async function run(task: Promise<unknown>) {
    setNotice('')
    await task.catch((e) => setNotice(e.message))
    load()
  }

  return (
    <>
      {notice && <p className="notice">{notice}</p>}
      {bookings?.length === 0 && <p className="text-sm text-slate-500">No bookings yet.</p>}
      {bookings?.map((b) => {
        const hiring = b.hirerId === userId
        const other = hiring ? b.worker : b.hirer
        const open = b.status === 'PENDING' || b.status === 'ACTIVE'
        const act = (action: string) => run(api('/api/bookings', { bookingId: b.id, action }, 'PATCH'))
        return (
          <div key={b.id} className="card space-y-2">
            <div className="flex justify-between gap-2">
              <p className="font-bold">{b.job.title}</p>
              <p className="text-xs font-semibold text-brand-blue">{b.status}</p>
            </div>
            <p className="text-sm text-slate-500">{hiring ? 'Worker' : 'Hirer'}: {other.name} · {formatCurrency(b.agreedAmount)}</p>
            <div className="flex flex-wrap gap-2">
              <Link className="btn-light" href={`/chat?with=${other.profileId}`}>Message</Link>
              {hiring && b.status === 'PENDING' && <button className="btn" onClick={() => act('accept')}>Accept and lock payment</button>}
              {hiring && b.status === 'ACTIVE' && <button className="btn" onClick={() => act('complete')}>Mark done and pay</button>}
              {open && <button className="btn-light" onClick={() => act('cancel')}>Cancel</button>}
              {b.status === 'COMPLETED' && b.reviews.length === 0 && (
                <select className="field !w-auto" value="" onChange={(e) => run(api('/api/reviews', { bookingId: b.id, stars: e.target.value }))}>
                  <option value="" disabled>Rate {other.name}</option>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
                </select>
              )}
            </div>
          </div>
        )
      })}
    </>
  )
}
