'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ArrowLeft, Bot, Phone, Image as ImageIcon, CreditCard, LogOut, Menu, User } from 'lucide-react'
import { cn } from '@/lib/utils'

export const NAV_ITEMS = [
  { key: 'chat', label: 'Chat', icon: Bot, href: '/chat' },
  { key: 'calling', label: 'Calling', icon: Phone, href: '/calling' },
  { key: 'video', label: 'Video', icon: ImageIcon, href: '/video-upload' },
  { key: 'wallet', label: 'Wallet', icon: CreditCard, href: '/wallet' },
  { key: 'back', label: 'Back', icon: ArrowLeft, href: '#', onBack: true },
]

export function TopHeader({ user, onBack, onLogout, className }: { user: any; onBack?: () => void; onLogout?: () => void; className?: string }) {
  const pathname = usePathname()
  const router = useRouter()

  return (
    <div className={cn('flex items-center justify-between px-4 py-3 bg-brand-blue text-white shadow-md z-20', className)}>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center border border-white/30">
            <User className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight">WorkBridge</div>
            <div className="text-xs opacity-90">Skill-First Hiring</div>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 border border-white/20 backdrop-blur">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-semibold">{user?.profileId}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {onBack && (
          <button
            onClick={onBack}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 border border-white/20 hover:bg-white/20 transition text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> <span>Back</span>
          </button>
        )}
        <button
          onClick={onLogout}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 border border-white/20 hover:bg-white/20 transition text-sm font-medium"
        >
          <LogOut className="w-4 h-4" /> <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </div>
  )
}

export function BottomNav({ activeKey }: { activeKey?: string }) {
  const router = useRouter()

  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-slate-900 border-t border-slate-700 flex items-center justify-center px-4 z-50 shadow-2xl">
      <div className="flex w-full max-w-md justify-around items-center gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive = activeKey === item.key
          const isBack = item.key === 'back'
          return (
            <button
              key={item.key}
              onClick={() => {
                if (item.onBack) { router.back(); return }
                router.push(item.href)
              }}
              className={cn(
                'flex flex-col items-center justify-center gap-1 w-12 h-full rounded-2xl transition-all',
                isActive
                  ? 'bg-emerald-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              )}
            >
              <item.icon className={cn('w-5 h-5', isActive ? 'text-white' : 'text-slate-400')} />
              <span className={cn('text-xs font-medium leading-none', isActive ? 'text-white' : 'text-slate-500')}>
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
