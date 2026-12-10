'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Lock, ArrowLeft } from 'lucide-react'

export default function VerifyOTPPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = async (e: FormData) => {
    setLoading(true)
    const otpVal = e.get('otp') as string
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: otpVal }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      document.cookie = `wb_token=${data.token}; path=/; max-age=${7 * 24 * 60 * 60}; sameSite=lax`
      router.push('/home')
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
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Verify OTP</h2>
          <p className="text-slate-500 mt-2">Enter the 6-digit code sent to {email}</p>
        </div>

        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">6-Digit OTP</label>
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
              <input type="hidden" name="otp" value={otp} />
            </div>
          </div>
          {message && <p className="text-sm text-amber-600 bg-amber-50 p-2 rounded-lg">{message}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl bg-emerald-600 text-white font-bold text-lg disabled:opacity-60 transition"
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-slate-500">
          Didn't receive a code?{' '}
          <a href="/login" className="text-brand-blue font-semibold hover:underline">Request again</a>
        </p>
      </div>
    </div>
  )
}
