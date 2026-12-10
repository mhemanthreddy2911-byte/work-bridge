'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Phone, User as UserIcon, Mic, Volume2, VolumeX, ArrowLeft, Clock, CheckCircle2, Image as ImageIcon } from 'lucide-react'
import { TopHeader, BottomNav, NAV_ITEMS } from '@/components/layout/nav'

export default function CallingPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [target, setTarget] = useState<any>(null)
  const [callState, setCallState] = useState<'idle' | 'dialing' | 'ringing' | 'active' | 'ended'>('idle')
  const [duration, setDuration] = useState(0)
  const [muted, setMuted] = useState(false)
  const [speaker, setSpeaker] = useState(false)
  const [incoming, setIncoming] = useState<{ callerProfileId: string; callerId: string; bookingId?: string } | null>(null)
  const timerRef = useRef<number>(0)

  const [profileId, setProfileId] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setProfileId(params.get('profileId') || '')
  }, [])

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => setUser(d.user || null))
  }, [])

  const handleLogout = () => {
    document.cookie = 'wb_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
    router.push('/login')
  }

  const back = () => router.back()

  if (!user) return null

  const startTimer = () => {
    timerRef.current = window.setInterval(() => setDuration((d) => d + 1), 1000)
  }
  const stopTimer = () => {
    if (timerRef.current) window.clearInterval(timerRef.current)
  }

  const initiateCall = () => {
    if (!target) return
    setCallState('dialing')
  }

  const acceptCall = () => {
    setCallState('active')
    setIncoming(null)
    startTimer()
  }

  const declineCall = () => {
    setCallState('idle')
    setIncoming(null)
  }

  const endCall = () => {
    setCallState('ended')
    stopTimer()
    setTimeout(() => setCallState('idle'), 1500)
  }

  return (
    <div className="min-h-screen bg-slate-900 pt-14 pb-20 flex flex-col">
      <TopHeader user={user} onBack={back} onLogout={handleLogout} />

      {incoming && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/95 backdrop-blur p-6">
          <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center mb-6 shadow-2xl border border-slate-700">
            <Phone className="w-10 h-10 text-emerald-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-1">Incoming Call</h2>
          <p className="text-slate-400 mb-8">{incoming.callerProfileId} is calling</p>
          <div className="flex gap-4">
            <button onClick={declineCall} className="px-6 py-3 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition">
              Decline
            </button>
            <button onClick={acceptCall} className="px-6 py-3 rounded-xl bg-emerald-500 text-white font-semibold hover:bg-emerald-600 transition shadow-lg shadow-emerald-500/30">
              Accept
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-xl mx-auto px-4 py-4 space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">Calling</h1>
          <p className="text-slate-400 text-sm">Profile ID-based voice calling. No phone numbers exposed.</p>
        </div>

        {callState === 'idle' && (
          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center">
                <UserIcon className="w-5 h-5 text-slate-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Dial a Profile ID</p>
                <p className="text-xs text-slate-400">Enter WB-XXXXXX</p>
              </div>
            </div>
            <input
              value={profileId}
              onChange={(e) => {
                // handled via URL param; here just for demo
              }}
              className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-600 text-white text-lg font-mono text-center focus:ring-2 focus:ring-brand-blue outline-none mb-4"
              placeholder="WB-104921"
              readOnly
            />
            <button
              onClick={initiateCall}
              disabled={!profileId.startsWith('WB-')}
              className="w-full py-4 rounded-xl bg-brand-blue text-white font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-600 transition"
            >
              {callState === ('dialing' as any) ? 'Dialing...' : 'Call via Profile ID'}
            </button>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button className="py-3 rounded-xl border border-slate-600 text-slate-300 text-sm hover:bg-slate-700 transition flex items-center justify-center gap-2">
                <Clock className="w-4 h-4" /> Call Log
              </button>
              <button className="py-3 rounded-xl border border-slate-600 text-slate-300 text-sm hover:bg-slate-700 transition flex items-center justify-center gap-2">
                <ImageIcon className="w-4 h-4" /> Contacts
              </button>
            </div>
          </div>
        )}

        {callState === 'active' && (
          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 text-center shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-brand-blue/20 flex items-center justify-center mx-auto mb-4 border border-brand-blue/30">
              <Phone className="w-8 h-8 text-brand-blue" />
            </div>
            <p className="text-white font-bold text-sm mb-1">{target?.name || profileId}</p>
            <p className="text-emerald-400 text-xs mb-6">Connected • Profile ID calling</p>
            <div className="text-4xl font-mono font-bold text-white mb-8">
              {Math.floor(duration / 60).toString().padStart(2, '0')}:{ (duration % 60).toString().padStart(2, '0') }
            </div>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => { setMuted(!muted) }}
                className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition"
              >
                <Mic className={muted ? 'w-5 h-5 text-red-400' : 'w-5 h-5'} />
              </button>
              <button
                onClick={() => { setSpeaker(!speaker) }}
                className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition"
              >
                <Volume2 className={speaker ? 'w-5 h-5 text-emerald-400' : 'w-5 h-5'} />
              </button>
              <button onClick={endCall} className="w-12 h-12 rounded-full bg-red-500 flex items-center justify-center text-white shadow-lg shadow-red-500/30">
                <Phone className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {callState === 'ended' && (
          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4 border border-emerald-500/30">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-white font-bold text-lg">Call Ended</h3>
            <p className="text-slate-400 text-sm mt-1">Duration: {Math.floor(duration / 60).toString().padStart(2, '0')}:{ (duration % 60).toString().padStart(2, '0') }</p>
            <button onClick={() => setCallState('idle')} className="mt-4 text-sm font-semibold text-brand-blue hover:underline">
              Back to Dialer
            </button>
          </div>
        )}
      </main>
      <BottomNav activeKey={NAV_ITEMS[1].key} />
    </div>
  )
}
