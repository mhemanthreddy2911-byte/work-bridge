'use client'

import Link from 'next/link'
import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { AppShell } from '@/components/layout/nav'
import { api, cn } from '@/lib/utils'

export default function ChatPage() {
  return (
    <Suspense>
      <Chat />
    </Suspense>
  )
}

function Chat() {
  const withId = useSearchParams().get('with')
  return <AppShell title="Chat">{(user) => (withId ? <Conversation key={withId} withId={withId} userId={user.id} /> : <Inbox />)}</AppShell>
}

function Inbox() {
  const [list, setList] = useState<any[] | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    api('/api/messages').then((d) => setList(d.conversations)).catch((e) => setError(e.message))
  }, [])
  return (
    <>
      {error && <p className="notice">{error}</p>}
      {list?.length === 0 && <p className="text-sm text-slate-500">No conversations yet. Message someone from Jobs or Give Work.</p>}
      {list?.map((c) => (
        <Link key={c.profileId} href={`/chat?with=${c.profileId}`} className="card block">
          <p className="font-bold">{c.name}</p>
          <p className="text-sm text-slate-500 truncate">{c.last}</p>
        </Link>
      ))}
    </>
  )
}

function Conversation({ withId, userId }: { withId: string; userId: string }) {
  const [other, setOther] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const end = useRef<HTMLDivElement>(null)

  const load = useCallback(
    () =>
      api(`/api/messages?with=${encodeURIComponent(withId)}`)
        .then((d) => { setOther(d.other); setMessages(d.messages); setError('') })
        .catch((e) => setError(e.message)),
    [withId],
  )

  // Polling instead of a socket server, which a serverless host cannot run.
  useEffect(() => {
    load()
    const timer = setInterval(() => { if (!document.hidden) load() }, 4000)
    return () => clearInterval(timer)
  }, [load])

  useEffect(() => { end.current?.scrollIntoView() }, [messages.length])

  async function send(e: React.FormEvent) {
    e.preventDefault()
    const content = input.trim()
    if (!content) return
    setInput('')
    try {
      await api('/api/messages', { to: withId, content })
      await load()
    } catch (err: any) {
      setInput(content)
      setError(err.message)
    }
  }

  return (
    <>
      <p className="font-semibold">{other ? `${other.name} (${other.profileId})` : withId}</p>
      {error && <p className="notice">{error}</p>}
      <div className="space-y-2 pb-16">
        {messages.map((m) => (
          <div key={m.id} className={cn('flex', m.senderId === userId && 'justify-end')}>
            <p className={cn('max-w-[80%] px-3 py-2 rounded-2xl text-sm break-words', m.senderId === userId ? 'bg-brand-blue text-white' : 'bg-white border border-slate-200')}>
              {m.content}
            </p>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form onSubmit={send} className="fixed bottom-16 inset-x-0 max-w-xl mx-auto flex gap-2 p-2 bg-slate-50">
        <input className="field" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a message" />
        <button className="btn">Send</button>
      </form>
    </>
  )
}
