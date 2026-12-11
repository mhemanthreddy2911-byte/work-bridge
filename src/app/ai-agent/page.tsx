'use client'

import { AppShell } from '@/components/layout/nav'
import Assistant from '@/components/ai/Assistant'

export default function AssistantPage() {
  return <AppShell title="Assistant">{() => <Assistant className="h-[65vh] rounded-2xl border border-slate-200 overflow-hidden" />}</AppShell>
}
