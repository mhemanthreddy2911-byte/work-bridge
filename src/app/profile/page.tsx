'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { User as UserIcon, Star, ShieldCheck, Briefcase, Phone, Image as ImageIcon, FileText, ArrowLeft, TrendingUp, ChevronRight } from 'lucide-react'
import { TopHeader, BottomNav, NAV_ITEMS } from '@/components/layout/nav'
import { formatCurrency } from '@/lib/utils'

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [portfolio, setPortfolio] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        setUser(d.user || null)
        setLoading(false)
      })
    fetch('/api/portfolio?ownerId=')
      .then((r) => r.json())
      .then((d) => setPortfolio(d.items || []))
  }, [])

  const handleLogout = () => {
    document.cookie = 'wb_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
    router.push('/login')
  }

  const back = () => router.back()

  if (loading || !user) return null

  const skills = user.skills || []
  const badges = user.badges || []

  return (
    <div className="min-h-screen bg-slate-50 pt-14 pb-20">
      <TopHeader user={user} onBack={back} onLogout={handleLogout} />
      <main className="max-w-xl mx-auto px-4 py-4 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex flex-col items-center text-center mb-5">
            <div className="w-16 h-16 rounded-full bg-brand-blue/10 flex items-center justify-center overflow-hidden mx-auto mb-3 border border-brand-blue/20">
              <UserIcon className="w-8 h-8 text-brand-blue" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
            <p className="text-brand-blue font-bold text-sm">Profile ID: {user.profileId}</p>
            <div className="flex items-center gap-1 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-xs text-slate-500">Verified</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-xs text-slate-500 uppercase tracking-wider">Rating</p>
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="font-bold text-slate-900">{user.ratingAvg}</span>
                <span className="text-xs text-slate-500 ml-1">({user.totalReviews})</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-xs text-slate-500 uppercase tracking-wider">Wallet</p>
              <p className="font-bold text-slate-900">{formatCurrency(user.wallet?.availableBalance || 0)}</p>
            </div>
          </div>

          <div className="space-y-3 mb-5">
            <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-slate-500" />
                <span className="text-sm text-slate-700">Experience</span>
              </div>
              <span className="text-sm font-semibold text-slate-900">{user.experienceYears} years</span>
            </div>
            <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-500" />
                <span className="text-sm text-slate-700">Work Type</span>
              </div>
              <span className="text-sm font-semibold text-slate-900 capitalize">{user.workType.replace('_', ' ')}</span>
            </div>
            <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-500" />
                <span className="text-sm text-slate-700">Education</span>
              </div>
              <span className="text-sm font-semibold text-slate-900">{user.education}</span>
            </div>
            <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-slate-500" />
                <span className="text-sm text-slate-700">Location</span>
              </div>
              <span className="text-sm font-semibold text-slate-900">{user.location}</span>
            </div>
          </div>

          <div className="mb-5">
            <h3 className="font-bold text-slate-900 mb-2 text-sm">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {skills.map((s: string) => (
                <span key={s} className="px-2.5 py-1 rounded-full bg-brand-blue/10 text-brand-blue text-xs font-medium border border-brand-blue/20">
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="mb-5">
            <h3 className="font-bold text-slate-900 mb-2 text-sm">Badges</h3>
            <div className="flex flex-wrap gap-2">
              {badges.map((b: string) => (
                <span key={b} className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-medium border border-amber-200">
                  {b}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-brand-blue" /> Skill Portfolio
          </h3>
          {portfolio.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-6">No portfolio items yet. Upload your skill reels and work photos.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {portfolio.map((item) => (
                <div key={item.id} className="relative group">
                  {item.mediaType === 'VIDEO' ? (
                    <video className="w-full h-24 rounded-xl object-cover bg-slate-100" src={item.mediaUrl} />
                  ) : (
                    <img className="w-full h-24 rounded-xl object-cover bg-slate-100" src={item.mediaUrl} alt={item.title} />
                  )}
                  <div className="absolute inset-0 bg-black/40 rounded-xl opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                    <div className="flex items-center gap-2 px-2 py-1 rounded bg-white">
                      <ImageIcon className="w-3 h-3 text-slate-500" />
                      <span className="text-[10px] font-bold text-slate-700">{item.mediaType}</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">{item.title}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <BottomNav activeKey={NAV_ITEMS[0].key} />
    </div>
  )
}
