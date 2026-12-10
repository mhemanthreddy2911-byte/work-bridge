'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Bot, Send, ArrowLeft, Copy, Clock } from 'lucide-react'
import { TopHeader, BottomNav, NAV_ITEMS } from '@/components/layout/nav'

export default function AIAgentPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string; time: string }[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => setUser(d.user || null))
    addMessage('assistant', `Hi ${user?.name || 'there'}! I'm your WorkBridge AI assistant. I can help you find jobs, post work, check your wallet, book workers, and more. What do you need?`)
  }, [])

  const addMessage = (role: 'user' | 'assistant', text: string) => {
    const msg = { role, text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    setMessages((prev) => [...prev, msg])
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  const handleLogout = () => {
    document.cookie = 'wb_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
    router.push('/login')
  }

  const back = () => router.back()

  if (!user) return null

  const handleSend = async (e: FormData) => {
    const text = input
    if (!text.trim()) return
    setInput('')
    addMessage('user', text)
    setLoading(true)

    try {
      const res = await fetch('/api/ai-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      })
      const data = await res.json()
      const reply = data.result?.message || 'I could not process that. Try asking me to find jobs, post work, check your wallet, or book a worker.'
      addMessage('assistant', reply)

      if (data.result?.navigateTo && data.result.navigateTo !== '/home') {
        setTimeout(() => { router.push(data.result.navigateTo) }, 1500)
      }
    } catch (err) {
      addMessage('assistant', 'Sorry, I had trouble connecting. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const quickActions = [
    { label: 'Find jobs near me', text: 'Find jobs near me' },
    { label: 'Check wallet balance', text: 'What is my wallet balance?' },
    { label: 'My profile', text: 'Show my profile' },
    { label: 'Post a job', text: 'Help me post a job' },
    { label: 'Find workers', text: 'Find skilled workers' },
  ]

  return (
    <div className="min-h-screen bg-slate-50 pt-14 pb-20">
      <TopHeader user={user} onBack={back} onLogout={handleLogout} />
      <main className="max-w-xl mx-auto px-4 py-4 space-y-4 h-[calc(100vh-14rem-4rem)] flex flex-col">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm mb-2">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-brand-blue/10 flex items-center justify-center">
              <Bot className="w-5 h-5 text-brand-blue" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-lg">AI Assistant</h2>
              <p className="text-xs text-slate-500">Your intelligent work companion</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-4">
            {quickActions.map((qa) => (
              <button
                key={qa.label}
                onClick={() => {
                  setInput(qa.text)
                  // trigger send via form not easy here; just set input
                }}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-600 font-medium text-left hover:bg-brand-blue/5 hover:text-brand-blue transition"
              >
                {qa.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 space-y-3 pb-2">
          {messages.map((m) => (
            <div key={m.time + m.text} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
              <div className={cn('max-w-[85%] px-3 py-2 rounded-2xl break-words', m.role === 'user' ? 'ml-auto bg-brand-blue text-white rounded-bl-none' : 'mr-auto bg-white text-slate-900 border border-slate-200 rounded-br-none shadow-sm')}>
                <p className="text-sm leading-relaxed">{m.text}</p>
                <p className="text-[10px] text-right mt-1 {m.role === 'user' ? 'text-blue-200' : 'text-slate-400'}">{m.time}</p>
                {m.role === 'assistant' && (
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(m.text)
                    }}
                    className="mt-1 text-[10px] text-brand-blue hover:underline flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3 mr-1" /> Copy
                  </button>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="justify-start">
              <div className="max-w-[85%] px-3 py-2 rounded-2xl bg-slate-100 border border-slate-200 rounded-br-none">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-brand-blue animate-pulse" />
                  <span className="text-xs text-slate-500">AI is typing...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form action={handleSend} className="mt-2 flex gap-2 bg-white rounded-2xl border border-slate-200 p-2 shadow-sm">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue outline-none text-sm placeholder:text-slate-400"
            placeholder="Ask me to find jobs, post work, check wallet..."
          />
          <button type="submit" disabled={loading} className="w-10 h-10 rounded-xl bg-brand-blue text-white flex items-center justify-center disabled:opacity-50 hover:bg-blue-600 transition">
            <Send className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center mt-3">
          <p className="text-xs text-slate-400">Tip: Try "Find electrician jobs in Mumbai" or "Check my wallet balance"</p>
        </div>
      </main>
      <BottomNav activeKey={NAV_ITEMS[0].key} />
    </div>
  )
}

function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}
