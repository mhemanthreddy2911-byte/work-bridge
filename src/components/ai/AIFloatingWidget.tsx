'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { Bot, X } from 'lucide-react'
import Assistant from './Assistant'

// Signed-out pages have nothing to ask about; chat and the assistant page have their own input.
const HIDDEN = ['/', '/login', '/register', '/chat', '/ai-agent']

export default function AIFloatingWidget() {
  const [open, setOpen] = useState(false)
  if (HIDDEN.includes(usePathname())) return null
  return (
    <div className="fixed bottom-20 right-4 z-50 flex flex-col items-end gap-2">
      {open && <Assistant className="h-[min(420px,60vh)] w-[min(340px,calc(100vw-2rem))] rounded-2xl border border-slate-200 shadow-2xl overflow-hidden" />}
      <button onClick={() => setOpen(!open)} aria-label="Assistant" className="w-14 h-14 rounded-full bg-brand-blue text-white flex items-center justify-center shadow-xl">
        {open ? <X className="w-6 h-6" /> : <Bot className="w-7 h-7" />}
      </button>
    </div>
  )
}
