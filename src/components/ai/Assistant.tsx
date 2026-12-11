'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { api, cn } from '@/lib/utils'

export default function Assistant({ className }: { className?: string }) {
  const router = useRouter()
  const [messages, setMessages] = useState([{ mine: false, text: 'Hi! Ask me for jobs, workers, your wallet or your bookings.' }])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [messages.length])

  async function send(e: React.FormEvent) {
    e.preventDefault()
    const text = input.trim()
    if (!text) return
    setInput('')
    setBusy(true)
    setMessages((m) => [...m, { mine: true, text }])
    try {
      const { result } = await api('/api/ai-agent', { message: text })
      setMessages((m) => [...m, { mine: false, text: result.message }])
      if (result.navigateTo) setTimeout(() => router.push(result.navigateTo), 1200)
    } catch (err: any) {
      setMessages((m) => [...m, { mine: false, text: err.message }])
    }
    setBusy(false)
  }

  return (
    <div className={cn('flex flex-col bg-white text-slate-900', className)}>
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {messages.map((m, i) => (
          <p key={i} className={cn('w-fit max-w-[85%] whitespace-pre-line px-3 py-2 rounded-2xl text-sm', m.mine ? 'ml-auto bg-brand-blue text-white' : 'bg-slate-100')}>
            {m.text}
          </p>
        ))}
        <div ref={end} />
      </div>
      <form onSubmit={send} className="p-2 border-t border-slate-200 flex gap-2">
        <input className="field" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Find electrician jobs" />
        <button className="btn" disabled={busy}>Send</button>
      </form>
    </div>
  )
}
