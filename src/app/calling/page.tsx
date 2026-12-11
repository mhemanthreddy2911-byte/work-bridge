'use client'

import { Suspense, useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { AppShell } from '@/components/layout/nav'
import { api } from '@/lib/utils'

export default function CallingPage() {
  return (
    <Suspense>
      <Calling />
    </Suspense>
  )
}

function Calling() {
  const preset = useSearchParams().get('profileId') ?? ''
  return <AppShell title="Call by Profile ID">{(user) => <Dialer preset={preset} userId={user.id} />}</AppShell>
}

function Dialer({ preset, userId }: { preset: string; userId: string }) {
  const [profileId, setProfileId] = useState(preset)
  const [calls, setCalls] = useState<any[]>([])
  const [notice, setNotice] = useState('')

  const load = useCallback(() => api('/api/calls').then((d) => setCalls(d.calls)).catch((e) => setNotice(e.message)), [])
  useEffect(() => { load() }, [load])

  async function request(e: React.FormEvent) {
    e.preventDefault()
    try {
      const { name } = await api('/api/calls', { receiverProfileId: profileId.trim().toUpperCase() })
      setNotice(`Call request sent to ${name}. They will see it in Chat.`)
      load()
    } catch (err: any) {
      setNotice(err.message)
    }
  }

  return (
    <>
      <p className="notice">Live voice calling is not built yet. This sends a call request without sharing phone numbers.</p>
      <form onSubmit={request} className="card space-y-2">
        <input className="field text-center font-mono" required value={profileId} onChange={(e) => setProfileId(e.target.value)} placeholder="WB-104921" />
        <button className="btn w-full">Send call request</button>
      </form>
      {notice && <p className="notice">{notice}</p>}
      {calls.map((c) => {
        const outgoing = c.callerId === userId
        const other = outgoing ? c.receiver : c.caller
        return (
          <p key={c.id} className="card text-sm">
            {outgoing ? 'To' : 'From'} {other?.name} ({other?.profileId}) · {new Date(c.createdAt).toLocaleString('en-IN')}
          </p>
        )
      })}
    </>
  )
}
