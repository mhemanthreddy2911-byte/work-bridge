'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Mail, User as UserIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function LoginPage() {
  const [step, setStep] = useState<'email' | 'otp'>('email')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function handleRequestOTP(e: FormData) {
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      setMessage(data.otp ? `Dev OTP: ${data.otp}` : 'OTP sent to your email')
      setStep('otp')
    } catch (err: any) {
      setMessage(err.message || 'Error')
    } finally {
      setLoading(false)
    }
  }

  async function handleVerifyOTP(e: FormData) {
    setLoading(true)
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      document.cookie = `wb_token=${data.token}; path=/; max-age=${7 * 24 * 60 * 60}; sameSite=lax`
      window.location.href = '/home'
    } catch (err: any) {
      setMessage(err.message || 'Invalid OTP')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-blue text-white mb-4">
            <UserIcon className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Welcome back</h2>
          <p className="text-slate-500 mt-2">Sign in to your WorkBridge account</p>
        </div>

        {step === 'email' ? (
          <form action={handleRequestOTP} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Email ID</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  name="email"
                  required
                  className="pl-10 w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue focus:border-transparent outline-none text-slate-900"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-brand-blue text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60 transition"
            >
              {loading ? (
                <span className="flex items-center gap-1">
                  <span className="animate-spin w-4 h-4 border-2 border-current rounded-full" /> Sending OTP...
                </span>
              ) : (
                'Send OTP'
              )}
            </button>
          </form>
        ) : (
          <form action={handleVerifyOTP} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">6-Digit OTP</label>
              <p className="text-xs text-slate-500">We sent an OTP to {email}</p>
              <div className="flex gap-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <input
                    key={i}
                    type="text"
                    maxLength={1}
                    className="w-8 h-10 text-center rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue text-slate-900 font-mono text-lg"
                    value={otp[i] || ''}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, '')
                      setOtp(v)
                    }}
                    autoFocus={i === 0}
                  />
                ))}
              </div>
              <input type="hidden" name="otp" value={otp} />
              <input type="hidden" name="email" value={email} />
            </div>
            {message && <p className="text-sm text-amber-600 bg-amber-50 p-2 rounded-lg">{message}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-emerald-600 text-white font-semibold disabled:opacity-60 transition"
            >
              {loading ? 'Verifying...' : 'Verify OTP & Sign In'}
            </button>
          </form>
        )}

        <p className="text-center mt-6 text-sm text-slate-500">
          Don't have an account?{' '}
          <Link href="/register" className="text-brand-blue font-semibold hover:underline">
            Create account
          </Link>
        </p>
      </div>
    </div>
  )
}
