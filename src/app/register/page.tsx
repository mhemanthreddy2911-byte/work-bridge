'use client'

import Link from 'next/link'
import { useState } from 'react'
import { SKILLS } from '@/lib/constants'
import { api } from '@/lib/utils'

const EDUCATION = ['Below 10th', '10th Pass', '12th Pass', 'Diploma', 'Graduate', 'Post Graduate']

export default function RegisterPage() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function register(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api('/api/auth/register', Object.fromEntries(new FormData(e.currentTarget)))
      window.location.href = '/home'
    } catch (err: any) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4">
      <form onSubmit={register} className="card max-w-lg mx-auto !p-6 space-y-3">
        <h1 className="text-xl font-bold text-center">Create your account</h1>
        <input className="field" name="name" required minLength={2} placeholder="Full name" />
        <input className="field" name="email" type="email" required placeholder="Email" />
        <input className="field" name="password" type="password" required minLength={8} placeholder="Password (8+ characters)" />
        <select className="field" name="role" defaultValue="BOTH">
          <option value="WORKER">I want to get work</option>
          <option value="HIRER">I want to hire</option>
          <option value="BOTH">Both</option>
        </select>
        <div className="grid grid-cols-2 gap-3">
          <input className="field" name="location" required placeholder="City / area" />
          <input className="field" name="pincode" placeholder="Pincode" />
        </div>
        <label className="block text-xs text-slate-500">Education
          <select className="field mt-1" name="education">{EDUCATION.map((x) => <option key={x}>{x}</option>)}</select>
        </label>
        <label className="block text-xs text-slate-500">Years of experience
          <input className="field mt-1" name="experienceYears" type="number" min={0} max={70} defaultValue={0} />
        </label>
        <label className="block text-xs text-slate-500">Primary skill
          <select className="field mt-1" name="primarySkill">{SKILLS.map((x) => <option key={x}>{x}</option>)}</select>
        </label>
        <input className="field" name="specialSkills" placeholder="Other skills, comma separated" />
        <select className="field" name="workType" defaultValue="BOTH">
          <option value="BOTH">Daily shifts and long-term</option>
          <option value="DAILY_SHIFT">Daily shifts only</option>
          <option value="LONG_TERM">Long-term only</option>
        </select>
        <textarea className="field" name="bio" rows={2} placeholder="About your work (optional)" />
        {error && <p className="notice">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
        <p className="text-center text-sm text-slate-500">
          Have an account? <Link href="/login" className="text-brand-blue font-semibold">Sign in</Link>
        </p>
      </form>
    </main>
  )
}
