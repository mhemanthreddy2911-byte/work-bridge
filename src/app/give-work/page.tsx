'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Search, MapPin, Filter, Briefcase, Clock, Users, Plus, Phone, MessageCircle, Star, TrendingUp, Wallet } from 'lucide-react'
import { TopHeader, BottomNav, NAV_ITEMS } from '@/components/layout/nav'
import { formatCurrency } from '@/lib/utils'

const CATEGORIES = [
  'Electrician', 'Plumber', 'Carpenter', 'Mason/Construction', 'Painting',
  'Tailoring', 'Driving', 'Delivery', 'Warehouse/Loading', 'Cleaning/Housekeeping',
  'Cooking/Catering', 'Farming/Agriculture', 'Retail Sales', 'Data Entry',
  'Office Admin', 'Security Guard', 'Mechanic', 'AC Technician',
]

const TIME_PERIODS = [
  { value: 'HOURLY', label: 'Hourly' },
  { value: 'DAILY_WAGE', label: 'Daily Wage' },
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'LONG_TERM_MONTHLY', label: 'Long-Term Monthly' },
]

const workers = [
  { profileId: 'WB-104921', name: 'Ramesh Kumar', skill: 'Electrician', rating: 4.7, reviews: 24, exp: 6, available: true, city: 'Mumbai', image: '', badges: ['Verified Skill', 'Top Rated'] },
  { profileId: 'WB-104922', name: 'Sunita Devi', skill: 'Tailoring', rating: 4.9, reviews: 31, exp: 4, available: true, city: 'Delhi', image: '', badges: ['Top Rated'] },
  { profileId: 'WB-104923', name: 'Arjun Patel', skill: 'Plumber', rating: 4.6, reviews: 18, exp: 8, available: false, city: 'Ahmedabad', image: '', badges: ['Punctual Pro'] },
  { profileId: 'WB-104924', name: 'Kavitha R', skill: 'Cooking/Catering', rating: 4.8, reviews: 27, exp: 5, available: true, city: 'Chennai', image: '', badges: ['Trusted'] },
  { profileId: 'WB-104925', name: 'Mohammed Ali', skill: 'Driving', rating: 4.5, reviews: 42, exp: 7, available: true, city: 'Hyderabad', image: '', badges: ['10+ Jobs Completed'] },
  { profileId: 'WB-104926', name: 'Lakshmi M', skill: 'Cleaning/Housekeeping', rating: 4.4, reviews: 15, exp: 3, available: true, city: 'Bangalore', image: '', badges: ['Verified Skill'] },
  { profileId: 'WB-104927', name: 'Rajesh Singh', skill: 'Mason/Construction', rating: 4.7, reviews: 38, exp: 9, available: false, city: 'Pune', image: '', badges: ['Top Rated', 'Punctual Pro'] },
  { profileId: 'WB-104928', name: 'Priya Nair', skill: 'AC Technician', rating: 4.6, reviews: 20, exp: 4, available: true, city: 'Kochi', image: '', badges: ['Verified Skill'] },
]

export default function GiveWorkPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [posting, setPosting] = useState(false)
  const [form, setForm] = useState({
    title: '', category: CATEGORIES[0], abilities: '', scope: '', timePeriod: 'DAILY_WAGE',
    location: '', wage: '', crewMode: false, crewSize: 1,
  })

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

  const handlePost = async (e: FormData) => {
    setPosting(true)
    const abilities = form.abilities.split(',').map((s) => s.trim()).filter(Boolean)
    try {
      await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          category: form.category,
          requiredAbilities: abilities,
          workScope: form.scope,
          timePeriod: form.timePeriod,
          location: form.location,
          wageAmount: parseFloat(form.wage) || 0,
          isCrewMode: form.crewMode,
          crewSize: form.crewSize,
        }),
      })
      setPosting(false)
      router.push('/give-work')
    } catch (err) {
      setPosting(false)
      alert('Failed to post job')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-14 pb-20">
      <TopHeader user={user} onBack={back} onLogout={handleLogout} />
      <main className="max-w-xl mx-auto px-4 py-4 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Give Work</h1>
            <p className="text-slate-500 text-sm">Post jobs & hire skilled workers</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm">
            <Wallet className="w-4 h-4 text-emerald-600" />
            <span className="text-sm font-bold text-slate-900">{formatCurrency(user.wallet?.availableBalance || 0)}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4 text-sm">Post a Work Requirement</h3>
          <form onSubmit={(e) => { e.preventDefault(); handlePost(new FormData(e.currentTarget as HTMLFormElement)) }} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Job Title</label>
              <input
                name="title"
                required
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue outline-none text-sm"
                placeholder="e.g. Home Wiring Repair"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-500 block mb-1">Category</label>
                <select
                  name="category"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-brand-blue outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 block mb-1">Time Period</label>
                <select
                  name="timePeriod"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-brand-blue outline-none"
                >
                  {TIME_PERIODS.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Required Worker Abilities (comma-separated)</label>
              <input
                name="abilities"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-brand-blue outline-none"
                placeholder="e.g. Wiring, Repair, Maintenance"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Scope / Ability of Work</label>
              <textarea
                name="scope"
                rows={2}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-brand-blue outline-none"
                placeholder="Describe the work to be done..."
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1">Place of Work</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input
                  name="location"
                  required
                  className="pl-10 w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue outline-none text-sm"
                  placeholder="Mumbai, India"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-500 block mb-1">Wage / Budget (₹)</label>
                <input
                  name="wage"
                  type="number"
                  required
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-brand-blue outline-none"
                  placeholder="0"
                />
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input
                    name="crewMode"
                    type="checkbox"
                    className="rounded border-slate-300 text-brand-blue focus:ring-brand-blue"
                  />
                  Crew / Team Mode
                </label>
              </div>
            </div>
            {form.crewMode && (
              <div>
                <label className="text-xs font-medium text-slate-500 block mb-1">Crew Size</label>
                <input
                  name="crewSize"
                  type="number"
                  min="1"
                  defaultValue="1"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-brand-blue outline-none"
                />
              </div>
            )}
            <button
              type="submit"
              disabled={posting}
              className="w-full py-3.5 rounded-xl bg-brand-blue text-white font-bold text-lg disabled:opacity-60 transition flex items-center justify-center gap-2"
            >
            {posting ? (
              <span className="flex items-center gap-1">
                <span className="animate-spin w-4 h-4 border-2 border-current rounded-full" /> Posting...
              </span>
            ) : (
              <span>Post Job</span>
            )}
            </button>
          </form>
        </div>

        <h3 className="flex items-center justify-between">
          <span className="font-bold text-slate-900 text-sm">Available Workers</span>
          <span className="text-xs text-slate-400">{workers.length} workers</span>
        </h3>
        <div className="space-y-3">
          {workers.map((w) => (
            <div key={w.profileId} className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden">
                    {getInitials(w.name)}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-900 text-sm">{w.name}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${w.available ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                        {w.available ? 'Available' : 'Busy'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      <span>{w.rating}</span>
                      <span className="ml-1">({w.reviews})</span>
                      <span>· {w.skill}</span>
                      <span>· {w.city}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-2">
                  <button
                    onClick={() => router.push(`/chat?otherId=${w.profileId}`)}
                    className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-brand-blue hover:text-white transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => router.push(`/calling?profileId=${w.profileId}`)}
                    className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-brand-blue hover:text-white transition"
                  >
                    <Phone className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-slate-900">{w.badges[0]}</span>
                  {w.badges[1] && <span className="text-[10px] font-bold bg-brand-blue/10 text-brand-blue px-1.5 py-0.5 rounded">{w.badges[1]}</span>}
                </div>
                <button
                  onClick={() => router.push(`/book-work?worker=${w.profileId}`)}
                  className="text-xs font-bold text-brand-blue bg-brand-blue/5 px-2 py-1 rounded hover:bg-brand-blue/10"
                >
                  Hire / Book
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
      <BottomNav activeKey={NAV_ITEMS[0].key} />
    </div>
  )
}

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
}
