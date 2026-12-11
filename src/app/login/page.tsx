'use client'

import Link from 'next/link'
import { useState } from 'react'
import { api } from '@/lib/utils'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function signIn(credentials: typeof form) {
    setBusy(true)
    setError('')
    try {
      await api('/api/auth/login', credentials)
      window.location.href = '/home'
    } catch (err: any) {
      setError(err.message)
      setBusy(false)
    }
  }

  const demo = (email: string) => signIn({ email, password: 'Demo@1234' })

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-md !p-8 space-y-4">
        <h1 className="text-2xl font-bold text-center">Sign in to WorkBridge</h1>
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); signIn(form) }}>
          <input className="field" type="email" required placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="field" type="password" required placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {error && <p className="notice">{error}</p>}
          <button className="btn w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <div className="grid grid-cols-2 gap-2">
          <button className="btn-light" disabled={busy} onClick={() => demo('ramesh@workbridge.local')}>Try as worker</button>
          <button className="btn-light" disabled={busy} onClick={() => demo('hirer1@workbridge.local')}>Try as hirer</button>
        </div>
        <p className="text-center text-sm text-slate-500">
          New here? <Link href="/register" className="text-brand-blue font-semibold">Create account</Link>
        </p>
      </div>
    </main>
  )
}
