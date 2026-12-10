'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Search, MapPin, Filter, Clock, Phone, MessageCircle, Star, ArrowRight, TrendingUp, Wallet } from 'lucide-react'
import { TopHeader, BottomNav, NAV_ITEMS } from '@/components/layout/nav'
import { formatCurrency, formatRelativeTime } from '@/lib/utils'

const CATEGORIES = [
  'All', 'Electrician', 'Plumber', 'Carpenter', 'Mason/Construction', 'Painting',
  'Tailoring', 'Driving', 'Delivery', 'Warehouse/Loading', 'Cleaning/Housekeeping',
  'Cooking/Catering', 'Farming/Agriculture', 'Retail Sales', 'Data Entry',
  'Office Admin', 'Security Guard', 'Mechanic', 'AC Technician',
]

export default function GetWorkPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [jobs, setJobs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState({
    category: 'All',
    radius: 10,
    availableNow: false,
    search: '',
  })

  useEffect(() => {
    loadUser()
    loadJobs()
  }, [])

  function loadUser() {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => setUser(d.user || null))
  }

  function loadJobs() {
    const params = new URLSearchParams()
    if (filter.category !== 'All') params.set('category', filter.category)
    if (filter.availableNow) params.set('urgent', 'true')
    if (filter.search) params.set('search', filter.search)
    fetch(`/api/jobs?${params}`)
      .then((r) => r.json())
      .then((d) => {
        setJobs(d.jobs || [])
        setLoading(false)
      })
  }

  const handleLogout = () => {
    document.cookie = 'wb_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
    router.push('/login')
  }

  const back = () => router.back()

  if (!user) return null

  return (
    <div className="min-h-screen bg-slate-50 pt-14 pb-20">
      <TopHeader user={user} onBack={back} onLogout={handleLogout} />
      <main className="max-w-xl mx-auto px-4 py-4 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Get Work</h1>
            <p className="text-slate-500 text-sm">Find daily shifts and long-term jobs</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm">
            <Wallet className="w-4 h-4 text-emerald-600" />
            <span className="text-sm font-bold text-slate-900">{formatCurrency(user.wallet?.availableBalance || 0)}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-3 text-sm">Account Summary</h3>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-xs text-slate-500">Skills</p>
              <p className="font-semibold text-slate-900">{user.skills?.join(', ') || '—'}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-xs text-slate-500">Experience</p>
              <p className="font-semibold text-slate-900">{user.experienceYears} years</p>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" />
              <span className="font-semibold text-slate-900">{user.ratingAvg} ★</span>
              <span className="text-xs text-slate-500 ml-1">({user.totalReviews})</span>
            </div>
            <button
              onClick={() => setFilter((p) => ({ ...p, availableNow: !p.availableNow }))}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium border ${
                filter.availableNow ? 'bg-amber-100 border-amber-200 text-amber-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Clock className="w-3 h-3" />
              Available Right Now
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-3 text-sm">Filters</h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1 block">Job Category</label>
              <select
                value={filter.category}
                onChange={(e) => setFilter({ ...filter, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-brand-blue outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-slate-500">Search</label>
              <input
                value={filter.search}
                onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-brand-blue outline-none"
                placeholder="Search jobs..."
              />
            </div>
          </div>
        </div>

        <h3 className="font-bold text-slate-900 text-sm">Job Feed</h3>
        {loading ? (
          <div className="h-64 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-blue"></div>
          </div>
        ) : jobs.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-slate-400">
            <TrendingUp className="w-10 h-10 mb-2 opacity-50" />
            <p>No jobs found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => (
              <div key={job.id} className="group relative">
                <div className="bg-white border border-slate-200 rounded-xl p-4 hover:shadow-md transition">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-brand-blue/10 flex items-center justify-center text-brand-blue font-bold text-xs">
                        {job.category[0]}
                      </div>
                      <span className="text-xs font-semibold text-slate-900">{job.title}</span>
                    </div>
                    {job.isUrgent && (
                      <span className="text-[10px] font-bold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">URGENT</span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span className="text-xs text-slate-600">{job.location}</span>
                    </div>
                    <div className="flex items-center gap-1 justify-end">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span className="text-xs text-slate-600">{job.timePeriod.replace('_', ' ')}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="font-bold text-slate-900">{formatCurrency(job.wageAmount)}</span>
                    <span className="text-xs text-slate-400">· {job.requiredAbilities?.slice(0, 3).join(', ') || 'General'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => router.push(`/chat?otherId=${job.hirerId}`)}
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-1"
                    >
                      <MessageCircle className="w-3 h-3" /> Message
                    </button>
                    <button
                      onClick={() => {
                        const amt = parseFloat(job.wageAmount)
                        fetch('/api/bookings', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ jobId: job.id, agreedAmount: amt }),
                        }).then(() => router.push('/wallet'))
                      }}
                      className="flex-1 px-3 py-2 rounded-lg bg-brand-blue text-white text-sm font-semibold flex items-center justify-center gap-1 hover:bg-blue-600 transition"
                    >
                      Book <ArrowRight className="w-3 h-3 ml-1" />
                    </button>
                  </div>
                </div>
                <div className="absolute top-2 left-2 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition">
                  New
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <BottomNav activeKey={NAV_ITEMS[0].key} />
    </div>
  )
}
