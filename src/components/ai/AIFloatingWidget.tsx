'use client'

import { useState, useEffect, useRef } from 'react'
import { Bot, Send, X, Maximize, Minimize, MessageCircle, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function AIFloatingWidget() {
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string; time: string }[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const addMessage = (role: 'user' | 'assistant', text: string) => {
    const msg = { role, text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    setMessages((prev) => [...prev, msg])
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  useEffect(() => {
    addMessage('assistant', 'Hi! I\'m your WorkBridge AI assistant. How can I help you today? Ask me to find jobs, post work, check your wallet, or book a worker.')
  }, [])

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

      // Auto-navigate if result suggests it
      if (data.result?.navigateTo && data.result?.navigateTo !== '/home') {
        setTimeout(() => {
          window.location.href = data.result.navigateTo
        }, 1500)
      }
    } catch (err) {
      addMessage('assistant', 'Sorry, I had trouble connecting. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-[90px] right-4 z-[60]">
      {/* Minimized bubble */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="w-14 h-14 rounded-full bg-brand-blue text-white flex items-center justify-center shadow-2xl border border-white/20 hover:bg-blue-600 transition"
          title="Open AI Assistant"
        >
          <Bot className="w-7 h-7" />
          <span className="absolute -top-2 -right-2 w-2 h-2 rounded-full bg-emerald-400 border-2 border-brand-blue animate-pulse" />
        </button>
      )}

      {/* Expanded panel */}
      {open && (
        <div className={`flex flex-col h-[500px] w-[360px] shadow-2xl rounded-2xl bg-white border border-slate-200 transition-all duration-300 ${
          expanded ? '' : 'scale-95 opacity-0 pointer-events-none'
        }`}>
          <div className="flex items-center justify-between px-4 py-3 bg-brand-blue text-white rounded-t-2xl cursor-pointer" onClick={() => setExpanded(!expanded)}>
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              <span className="font-semibold text-sm">WorkBridge AI</span>
            </div>
            {expanded ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </div>

          <div className={cn('flex-1 overflow-y-auto p-4 space-y-3', expanded ? '' : 'hidden')}>
            {messages.map((m) => (
              <div key={m.time + m.text} className={cn('max-w-[85%] px-3 py-2 rounded-2xl break-words', m.role === 'user' ? 'ml-auto bg-brand-blue text-white rounded-bl-none' : 'mr-auto bg-slate-100 text-slate-900 border border-slate-200 rounded-br-none')}>
                <p className="text-sm leading-relaxed">{m.text}</p>
                <p className="text-[10px] text-right mt-1 {m.role === 'user' ? 'text-blue-200' : 'text-slate-400'}">{m.time}</p>
              </div>
            ))}
            {loading && (
              <div className="mr-auto max-w-[85%] px-3 py-2 rounded-2xl bg-slate-100 border border-slate-200 rounded-br-none">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-brand-blue animate-pulse" />
                  <span className="text-xs text-slate-500">AI is typing...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form action={handleSend} className="p-3 border-t border-slate-200 bg-white">
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue outline-none text-sm placeholder:text-slate-400"
                placeholder="Ask me to find jobs, post work, check wallet..."
              />
              <button type="submit" disabled={loading} className="w-10 h-10 rounded-xl bg-brand-blue text-white flex items-center justify-center text-sm disabled:opacity-50 hover:bg-blue-600 transition">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
