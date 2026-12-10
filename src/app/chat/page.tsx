'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { io, type Socket } from 'socket.io-client'
import { MessageCircle, Send, Phone, Image as ImageIcon, Mic, ArrowLeft, User as UserIcon } from 'lucide-react'
import { TopHeader, BottomNav, NAV_ITEMS } from '@/components/layout/nav'
import { formatRelativeTime } from '@/lib/utils'

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001'

export default function ChatPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [otherUser, setOtherUser] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [input, setInput] = useState('')
  const [socket, setSocket] = useState<Socket | null>(null)
  const [loading, setLoading] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [translation, setTranslation] = useState(false)

  const [otherId, setOtherId] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setOtherId(params.get('otherId') || '')
  }, [])

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        setUser(d.user || null)
      })
  }, [])

  useEffect(() => {
    if (!user || !otherId) return
    fetch(`/api/messages?otherId=${otherId}`)
      .then((r) => r.json())
      .then((d) => setMessages(d.messages || []))
      .finally(() => setLoading(false))

    fetch(`/api/users?profileId=${otherId}`)
      .then((r) => r.json())
      .then((d) => setOtherUser(d.user || null))

    const token = document.cookie
      .split('; ')
      .find((row) => row.startsWith('wb_token='))
      ?.split('=')[1]

    const sio = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    })

    sio.on('connect', () => {
      sio.emit('join:booking', '')
    })

    sio.on('message:received', (msg: any) => {
      setMessages((prev) => [...prev, msg])
    })

    sio.on('typing:start', () => {})
    sio.on('typing:stop', () => {})

    setSocket(sio)
    return () => {
      sio.disconnect()
    }
  }, [user, otherId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleLogout = () => {
    document.cookie = 'wb_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
    router.push('/login')
  }

  const back = () => router.back()

  if (loading || !user) return null

  const sendMessage = (e: FormData) => {
    if (!input.trim() || !socket || !otherUser) return
    const msg = {
      receiverId: otherUser.id,
      receiverProfileId: otherUser.profileId,
      content: input,
      type: 'TEXT' as const,
    }
    socket.emit('message:send', msg)
    setInput('')
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-14 pb-20 flex flex-col">
      <TopHeader user={user} onBack={back} onLogout={handleLogout} />
      <main className="flex-1 max-w-xl mx-auto px-4 py-3 flex flex-col h-[calc(100vh-14rem-4rem)]">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm mb-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden flex-shrink-0">
            <UserIcon className="w-5 h-5 text-slate-500" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-slate-900 text-sm truncate">{otherUser?.name || 'Chat'}</p>
            <p className="text-[10px] text-slate-500 truncate">{otherUser?.profileId}</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-brand-blue hover:text-white transition">
              <Phone className="w-4 h-4" />
            </button>
            <label className="cursor-pointer w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-brand-blue hover:text-white transition">
              <ImageIcon className="w-4 h-4" />
              <input type="file" accept="image/*,video/*" className="hidden" onChange={(e) => {
                const file = e.target.files?.[0]
                if (!file || !socket) return
                const url = URL.createObjectURL(file)
                socket.emit('message:send', {
                  receiverId: otherUser.id,
                  receiverProfileId: otherUser.profileId,
                  content: '',
                  type: 'IMAGE',
                  attachmentUrl: url,
                })
                setMessages((prev) => [...prev, { senderId: user.id, senderProfileId: user.profileId, content: '', type: 'IMAGE', attachmentUrl: url, createdAt: new Date().toISOString() }])
              }} />
            </label>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 space-y-2 pb-2">
          {messages.map((msg) => {
            const isMine = msg.senderId === user.id
            return (
              <div key={msg.id} className={cn('flex', isMine ? 'justify-end' : 'justify-start')}>
                <div className={cn(
                  'max-w-[80%] px-3 py-2 rounded-2xl break-words',
                  isMine
                    ? 'bg-brand-blue text-white rounded-tr-none'
                    : 'bg-white text-slate-900 border border-slate-200 rounded-tl-none'
                )}>
                  {msg.type === 'IMAGE' && msg.attachmentUrl ? (
                    <img src={msg.attachmentUrl} alt="shared" className="w-24 h-24 rounded-xl object-cover cursor-pointer" />
                  ) : (
                    <p className="text-sm leading-relaxed">{msg.content || ''}</p>
                  )}
                  <p className="text-[10px] text-right mt-1 {isMine ? 'text-blue-200' : 'text-slate-400'}">
                    {formatRelativeTime(msg.createdAt)}
                  </p>
                </div>
              </div>
            )
          })}
          <div ref={messagesEndRef} />
        </div>

        <form action={sendMessage} className="mt-2 flex gap-2 bg-white rounded-2xl border border-slate-200 p-2 shadow-sm">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border-b-0 border-r-0 border-slate-200 bg-transparent focus:ring-0 outline-none text-sm text-slate-900 placeholder:text-slate-400"
            placeholder="Type a message..."
          />
          <button type="submit" className="w-10 h-10 rounded-xl bg-brand-blue flex items-center justify-center text-white hover:bg-blue-600 transition disabled:opacity-50">
            <Send className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-2 flex items-center justify-between px-1">
          <button className="text-xs flex items-center gap-1 text-slate-500 hover:text-brand-blue transition">
            <Mic className="w-3 h-3 mr-1" /> Voice Note
          </button>
          <button
            onClick={() => setTranslation(!translation)}
            className={`text-xs flex items-center gap-1 transition ${translation ? 'text-brand-blue' : 'text-slate-500 hover:text-brand-blue'}`}
          >
            <MessageCircle className="w-3 h-3 mr-1" />
            {translation ? 'Translation: ON' : 'Translation: OFF'}
          </button>
        </div>
      </main>
      <BottomNav activeKey={NAV_ITEMS[0].key} />
    </div>
  )
}

function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}