'use client'

import { useState } from 'react'
import { User as UserIcon, Mail, MapPin, GraduationCap, Briefcase, Hash, Code, Smartphone } from 'lucide-react'
import { cn } from '@/lib/utils'

const SKILLS = [
  'Electrician', 'Plumber', 'Carpenter', 'Mason/Construction', 'Painting',
  'Tailoring', 'Driving', 'Delivery', 'Warehouse/Loading', 'Cleaning/Housekeeping',
  'Cooking/Catering', 'Farming/Agriculture', 'Retail Sales', 'Data Entry',
  'Office Admin', 'Security Guard', 'Mechanic', 'AC Technician',
]

const EDUCATION = ['Below 10th', '10th Pass', '12th Pass', 'Diploma', 'Graduate', 'Post Graduate']

export default function RegisterPage() {
  const [step, setStep] = useState<'form' | 'otp'>('form')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({
    name: '', email: '', location: '', pincode: '', education: '10th Pass',
    experienceYears: '', primarySkill: 'Electrician', specialSkills: [] as string[],
    workType: 'BOTH', bio: '', isAvailableNow: false,
  })

  const handleSubmit = async (e: FormData) => {
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          location: form.location,
          pincode: form.pincode,
          education: form.education,
          experienceYears: parseInt(form.experienceYears || '0'),
          primarySkill: form.primarySkill,
          specialSkills: form.specialSkills,
          workType: form.workType,
          bio: form.bio,
          isAvailableNow: form.isAvailableNow,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Registration failed')
      setMessage(data.otp ? `Dev OTP: ${data.otp}` : 'OTP sent to your email')
      setStep('otp')
    } catch (err: any) {
      setMessage(err.message || 'Error')
    } finally {
      setLoading(false)
    }
  }

  const verifyOTP = async (e: FormData) => {
    const otp = e.get('otp') as string
    setLoading(true)
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, otp }),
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
    <div className="min-h-screen bg-slate-50 p-4">
      <div className="max-w-lg mx-auto bg-white rounded-3xl shadow-xl p-6 md:p-10">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-brand-blue text-white mb-3">
            <UserIcon className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Create Account</h2>
          <p className="text-slate-500 text-sm">No resume needed — build your skill portfolio</p>
        </div>

        {step === 'form' ? (
          <form action={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-2">
                <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                  <UserIcon className="w-4 h-4" /> Full Name
                </label>
                <input
                  name="name"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue outline-none text-slate-900"
                  placeholder="Ramesh Kumar"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                  <Mail className="w-4 h-4" /> Email ID
                </label>
                <input name="email" type="email" required className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue outline-none text-slate-900" placeholder="you@example.com" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                  <MapPin className="w-4 h-4" /> Location / Area
                </label>
                <input name="location" required className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue outline-none text-slate-900" placeholder="Mumbai, India" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Pincode</label>
                <input name="pincode" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue outline-none text-slate-900" placeholder="400001" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                <GraduationCap className="w-4 h-4" /> Education Level
              </label>
              <select name="education" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue outline-none text-slate-900">
                {EDUCATION.map((edu) => (
                  <option key={edu} value={edu}>{edu}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                <Briefcase className="w-4 h-4" /> Years of Experience
              </label>
              <input name="experienceYears" type="number" defaultValue="0" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue outline-none text-slate-900" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                <Hash className="w-4 h-4" /> Primary Skill
              </label>
              <select name="primarySkill" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue outline-none text-slate-900">
                {SKILLS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                <Code className="w-4 h-4" /> Special Skills (tags)
              </label>
              <input
                name="specialSkills"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue outline-none text-slate-900"
                placeholder="e.g. Wiring, Repair, Maintenance (comma separated)"
              />
              <p className="text-xs text-slate-400">Comma-separated custom tags</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                <Smartphone className="w-4 h-4" /> Preferred Work Type
              </label>
              <select name="workType" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue outline-none text-slate-900">
                <option value="BOTH">Both (Daily Shift + Long-Term)</option>
                <option value="DAILY_SHIFT">Daily Shift Only</option>
                <option value="LONG_TERM">Long-Term Job Only</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Bio (optional)</label>
              <textarea name="bio" rows={2} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue outline-none text-slate-900" placeholder="Tell us about your work..." />
            </div>

            <label className="flex items-center gap-3 cursor-pointer group">
              <input
                name="isAvailableNow"
                type="checkbox"
                className="rounded border-slate-300 text-brand-blue focus:ring-brand-blue"
              />
              <span className="text-sm text-slate-700">I am available for work right now</span>
            </label>

            {message && <p className="text-sm text-amber-600 bg-amber-50 p-2 rounded-lg">{message}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl bg-brand-blue text-white font-bold text-lg disabled:opacity-60 transition"
            >
              {loading ? 'Creating account...' : 'Send OTP & Create Account'}
            </button>
          </form>
        ) : (
          <form action={verifyOTP} className="space-y-4 text-center">
            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-700">Enter 6-digit OTP</p>
              <p className="text-xs text-slate-500">Sent to {form.email}</p>
              <div className="flex gap-2 justify-center">
                {Array.from({ length: 6 }).map((_, i) => (
                  <input
                    key={i}
                    type="text"
                    maxLength={1}
                    className="w-8 h-10 text-center rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue text-slate-900 font-mono text-lg"
                    autoFocus={i === 0}
                  />
                ))}
              </div>
              <input type="hidden" name="otp" />
              <input type="hidden" name="email" value={form.email} />
            </div>
            {message && <p className="text-sm text-amber-600 bg-amber-50 p-2 rounded-lg">{message}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl bg-emerald-600 text-white font-bold text-lg disabled:opacity-60 transition"
            >
              {loading ? 'Verifying...' : 'Verify OTP & Join'}
            </button>
          </form>
        )}

        <p className="text-center mt-6 text-sm text-slate-500">
          Already have an account?{' '}
          <a href="/login" className="text-brand-blue font-semibold hover:underline">Sign in</a>
        </p>
      </div>
    </div>
  )
}
