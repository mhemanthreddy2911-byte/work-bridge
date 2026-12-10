'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Wallet, Briefcase, Star, ShieldCheck, TrendingUp, Phone, MessageCircle, Upload, ArrowLeft } from 'lucide-react'
import { TopHeader, BottomNav, NAV_ITEMS } from '@/components/layout/nav'
import { formatCurrency, getInitials } from '@/lib/utils'

export default function HomePage() {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => {
        setUser(data.user || null)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-blue"></div>
      </div>
    )
  }

  if (!user) {
    router.push('/login')
    return null
  }

  const handleLogout = () => {
    document.cookie = 'wb_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
    router.push('/login')
  }

  const back = () => router.back()

  return (
    <div className="min-h-screen bg-slate-50 pt-14 pb-20">
      <TopHeader user={user} onBack={back} onLogout={handleLogout} />
      <main className="max-w-xl mx-auto px-4 py-6 space-y-6">
        <div className="card animate-fade-in">
          <div className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-slate-500 text-sm">Good day,</p>
                <h1 className="text-2xl font-bold text-slate-900">{user.name}</h1>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-blue/10 border border-brand-blue/20 text-brand-blue text-sm font-medium">
                <ShieldCheck className="w-4 h-4" /> <span>{user.profileId}</span>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200">
                <Wallet className="w-5 h-5 text-emerald-600" />
                <div>
                  <p className="text-xs text-slate-500">Available Balance</p>
                  <p className="font-bold text-slate-900">{formatCurrency(user.wallet?.availableBalance || 0)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-100">
                <Star className="w-5 h-5 text-amber-500" />
                <div>
                  <p className="text-xs text-amber-600">Rating</p>
                  <p className="font-bold text-slate-900">{user.ratingAvg} ★ ({user.totalReviews})</p>
                </div>
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              <span className="px-2 py-1 rounded text-xs font-medium bg-slate-100 text-slate-600">
                {user.badges?.[0] || 'New Member'}
              </span>
              {user.badges?.[1] && (
                <span className="px-2 py-1 rounded text-xs font-medium bg-brand-blue/10 text-brand-blue">
                  {user.badges[1]}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <button
            onClick={() => router.push('/get-work')}
            className="group relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-brand-blue to-blue-600 group-hover:from-blue-600 group-hover:to-brand-blue transition p-1">
              <div className="bg-slate-50 p-6 rounded-2xl relative">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-white/80 flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-brand-blue" />
                  </div>
                  <div className="w-8 h-8 rounded-full bg-white text-brand-blue flex items-center justify-center text-xs font-bold">→</div>
                </div>
                <h3 className="text-xl font-bold text-slate-900">Get Work</h3>
                <p className="text-slate-500 mt-1">Find daily shifts &amp; long-term jobs near you</p>
                <div className="mt-6 flex items-center text-brand-blue text-sm font-semibold">
                  <TrendingUp className="w-4 h-4 mr-1" /> Browse Jobs
                </div>
              </div>
            </div>
          </button>

          <button
            onClick={() => router.push('/give-work')}
            className="group relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-emerald-600 group-hover:from-emerald-600 group-hover:to-emerald-500 transition p-1">
              <div className="bg-slate-50 p-6 rounded-2xl relative">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-white/80 flex items-center justify-center">
                    <Phone className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div className="w-8 h-8 rounded-full bg-white text-emerald-600 flex items-center justify-center text-xs font-bold">→</div>
                </div>
                <h3 className="text-xl font-bold text-slate-900">Give Work</h3>
                <p className="text-slate-500 mt-1">Post jobs &amp; hire skilled workers</p>
                <div className="mt-6 flex items-center text-emerald-600 text-sm font-semibold">
                  <MessageCircle className="w-4 h-4 mr-1" /> Post a Job
                </div>
              </div>
            </div>
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-brand-blue" /> Quick Actions
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <button className="flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition">
              <MessageCircle className="w-5 h-5 text-slate-500" />
              <span>Chat</span>
            </button>
            <button className="flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition">
              <Upload className="w-5 h-5 text-slate-500" />
              <span>Upload Media</span>
            </button>
          </div>
        </div>
      </main>
      <BottomNav activeKey={NAV_ITEMS[0].key} />
    </div>
  )
}
