'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Wallet, CreditCard, FileText, Clock, TrendingUp, ArrowLeft, Banknote, Send, ChevronRight } from 'lucide-react'
import { TopHeader, BottomNav, NAV_ITEMS } from '@/components/layout/nav'
import { formatCurrency } from '@/lib/utils'

export default function WalletPage() {
  const router = useRouter()
  const [wallet, setWallet] = useState<any>(null)
  const [user, setUser] = useState<any>(null)
  const [transactions, setTransactions] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<'overview' | 'passbook' | 'bank' | 'escrow'>('overview')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        setUser(d.user || null)
        setWallet(d.user?.wallet || null)
        setLoading(false)
      })
    fetch('/api/transactions?limit=30')
      .then((r) => r.json())
      .then((d) => setTransactions(d.transactions || []))
  }, [])

  const handleLogout = () => {
    document.cookie = 'wb_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
    router.push('/login')
  }

  const back = () => router.back()

  const avail = wallet?.availableBalance || 0
  const escrow = wallet?.escrowBalance || 0
  const total = wallet?.totalEarnings || 0

  if (loading || !user) return null

  const tabs: { key: 'overview' | 'passbook' | 'bank' | 'escrow'; label: string; icon: any }[] = [
    { key: 'overview', label: 'Overview', icon: Wallet },
    { key: 'escrow', label: 'Escrow', icon: Banknote },
    { key: 'passbook', label: 'Passbook', icon: FileText },
    { key: 'bank', label: 'Bank Link', icon: CreditCard },
  ]

  return (
    <div className="min-h-screen bg-slate-50 pt-14 pb-20">
      <TopHeader user={user} onBack={back} onLogout={handleLogout} />
      <main className="max-w-xl mx-auto px-4 py-4 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Wallet</h1>
            <p className="text-slate-500 text-sm">Your digital wallet & escrow</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm">
            <Wallet className="w-4 h-4 text-emerald-600" />
            <span className="text-sm font-bold text-slate-900">{formatCurrency(avail)}</span>
          </div>
        </div>

        {/* Balance cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Wallet className="w-5 h-5 text-emerald-600" />
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Available Balance</span>
              </div>
              <span className="text-xs font-medium text-slate-400">Withdrawable</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">{formatCurrency(avail)}</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Banknote className="w-5 h-5 text-amber-500" />
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Escrow Locked</span>
              </div>
              <span className="text-xs font-medium text-slate-400">Held in jobs</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">{formatCurrency(escrow)}</div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Earnings</span>
            <span className="text-xs font-medium text-slate-400">Lifetime</span>
          </div>
          <div className="text-3xl font-bold text-brand-blue">{formatCurrency(total)}</div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-slate-200 mb-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={cn(
                'px-4 py-2.5 text-sm font-medium rounded-t-xl transition',
                activeTab === t.key
                  ? 'bg-brand-blue text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              )}
            >
              <t.icon className={`w-4 h-4 ${activeTab === t.key ? 'text-white' : 'text-current'}`} />
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-3 text-sm">Recent Activity</h3>
            {transactions.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-8">No transactions yet</p>
            ) : (
              <div className="space-y-3">
                {transactions.slice(0, 10).map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                        <Clock className="w-4 h-4 text-slate-500" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{tx.description || tx.type}</p>
                        <p className="text-xs text-slate-500">{formatRelativeTime(tx.createdAt)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-bold ${tx.type === 'DEPOSIT' || tx.type === 'PAYOUT' || tx.type === 'ESCROW_RELEASE' ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {tx.type === 'WITHDRAWAL' || tx.type === 'ESCROW_LOCK' ? '-' : '+'}{formatCurrency(tx.amount)}
                      </p>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full border {tx.status === 'COMPLETED' ? 'border-emerald-200 text-emerald-600 bg-emerald-50' : 'border-slate-200 text-slate-500 bg-slate-50'}">
                        {tx.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'escrow' && (
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-3 text-sm">Escrow Safe-Pay</h3>
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
              <p className="text-sm text-amber-800 mb-2">When you book a worker, the agreed amount is locked in escrow and released automatically upon job completion.</p>
              <div className="flex items-center justify-between mt-3">
                <span className="text-sm font-semibold text-slate-900">Locked Amount</span>
                <span className="text-sm font-bold text-amber-600">{formatCurrency(escrow)}</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'passbook' && (
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-3 text-sm">Digital Work Passbook</h3>
            <p className="text-sm text-slate-500 mb-3">Verified income & work history statement for loans & welfare schemes.</p>
            <button
              onClick={() => {
                const content = `WORKBRIDGE WORK PASSBOOK\nUser: ${user.name}\nProfile ID: ${user.profileId}\nTotal Earnings: ₹${total}\nAvailable: ₹${avail}\nEscrow: ₹${escrow}\n\nGenerated on: ${new Date().toLocaleDateString()}`
                const blob = new Blob([content], { type: 'text/plain' })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `WorkBridge_Passbook_${user.profileId}.txt`
                a.click()
              }}
              className="w-full py-3 rounded-xl bg-brand-blue text-white font-semibold flex items-center justify-center gap-2 hover:bg-blue-600 transition"
            >
              <FileText className="w-4 h-4" /> Download Passbook
            </button>
          </div>
        )}

        {activeTab === 'bank' && (
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-3 text-sm">Link Bank Account</h3>
            <p className="text-sm text-slate-500 mb-3">Link your bank for instant deposits and same-day micro-withdrawals.</p>
            <form className="space-y-3" onSubmit={(e) => {
              e.preventDefault()
              alert('Bank account linked (demo). In production, this verifies via penny-drop.')
            }}>
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-500 block">Account Holder Name</label>
                <input className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-brand-blue outline-none" defaultValue={user.name} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-500 block">Account Number</label>
                <input className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-brand-blue outline-none" type="tel" placeholder="XXXX XXXX XXXX" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-500 block">IFSC Code</label>
                <input className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-brand-blue outline-none" placeholder="HDFC0001234" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-500 block">UPI ID (optional)</label>
                <input className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-brand-blue outline-none" placeholder="name@upi" />
              </div>
              <button type="submit" className="w-full py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition">
                Link & Verify Account
              </button>
            </form>
          </div>
        )}
      </main>
      <BottomNav activeKey={NAV_ITEMS[3].key} />
    </div>
  )
}

function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}

function formatRelativeTime(dateStr: string | undefined): string {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const now = new Date()
  const diffMins = Math.floor((now.getTime() - d.getTime()) / 60000)
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  return d.toLocaleDateString()
}
