'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { AppShell } from '@/components/layout/nav'
import { SKILLS } from '@/lib/constants'
import { api, formatCurrency } from '@/lib/utils'

export default function GiveWorkPage() {
  return <AppShell title="Give Work">{() => <Hiring />}</AppShell>
}

function Hiring() {
  const [jobs, setJobs] = useState<any[]>([])
  const [workers, setWorkers] = useState<any[]>([])
  const [jobId, setJobId] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const loadJobs = useCallback(() => api('/api/jobs?mine=true').then((d) => setJobs(d.jobs)), [])
  useEffect(() => {
    loadJobs().catch((e) => setNotice(e.message))
    api('/api/workers').then((d) => setWorkers(d.workers)).catch((e) => setNotice(e.message))
  }, [loadJobs])

  async function run(task: () => Promise<unknown>, success: string) {
    setBusy(true)
    try {
      await task()
      setNotice(success)
    } catch (e: any) {
      setNotice(e.message)
    }
    setBusy(false)
  }

  function post(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    run(async () => {
      await api('/api/jobs', {
        ...data,
        isUrgent: data.isUrgent === 'on',
        requiredAbilities: String(data.requiredAbilities).split(',').map((s) => s.trim()).filter(Boolean),
      })
      form.reset()
      await loadJobs()
    }, 'Job posted.')
  }

  const selected = jobId || jobs[0]?.id

  return (
    <>
      {notice && <p className="notice">{notice}</p>}
      <form onSubmit={post} className="card space-y-3">
        <p className="font-bold">Post a job</p>
        <input className="field" name="title" required placeholder="Job title" />
        <div className="grid grid-cols-2 gap-3">
          <select className="field" name="category">{SKILLS.map((s) => <option key={s}>{s}</option>)}</select>
          <select className="field" name="timePeriod" defaultValue="DAILY_WAGE">
            <option value="HOURLY">Hourly</option>
            <option value="DAILY_WAGE">Daily wage</option>
            <option value="WEEKLY">Weekly</option>
            <option value="LONG_TERM_MONTHLY">Monthly</option>
          </select>
        </div>
        <input className="field" name="requiredAbilities" placeholder="Abilities needed, comma separated" />
        <textarea className="field" name="workScope" rows={2} placeholder="Describe the work" />
        <input className="field" name="location" required placeholder="Place of work" />
        <div className="grid grid-cols-2 gap-3">
          <input className="field" name="wageAmount" type="number" min={1} required placeholder="Wage ₹" />
          <input className="field" name="crewSize" type="number" min={1} defaultValue={1} aria-label="Crew size" />
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isUrgent" /> Urgent</label>
        <button className="btn w-full" disabled={busy}>Post job</button>
      </form>

      <div className="card space-y-2">
        <p className="font-bold">Hire a worker</p>
        {jobs.length === 0 ? (
          <p className="text-sm text-slate-500">Post a job first, then hire for it.</p>
        ) : (
          <select className="field" value={selected} onChange={(e) => setJobId(e.target.value)}>
            {jobs.map((j) => <option key={j.id} value={j.id}>{j.title} — {formatCurrency(j.wageAmount)}</option>)}
          </select>
        )}
      </div>

      {workers.map((w) => (
        <div key={w.profileId} className="card space-y-2">
          <p className="font-bold">{w.name} {w.isAvailableNow && <span className="text-xs text-emerald-600">● available</span>}</p>
          <p className="text-sm text-slate-500">
            {w.profileId} · {(w.skills as string[]).join(', ')} · {w.location} · {w.experienceYears} yrs · {w.ratingAvg} ★ ({w.totalReviews})
          </p>
          <div className="grid grid-cols-3 gap-2">
            <Link className="btn-light" href={`/chat?with=${w.profileId}`}>Message</Link>
            <Link className="btn-light" href={`/calling?profileId=${w.profileId}`}>Call</Link>
            <button
              className="btn"
              disabled={!selected || busy}
              onClick={() => run(() => api('/api/bookings', { jobId: selected, workerProfileId: w.profileId }), `${w.name} hired. Payment is held in escrow.`)}
            >
              Hire
            </button>
          </div>
        </div>
      ))}
    </>
  )
}
