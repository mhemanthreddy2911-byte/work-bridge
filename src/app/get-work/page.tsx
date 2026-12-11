'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AppShell } from '@/components/layout/nav'
import { SKILLS } from '@/lib/constants'
import { api, formatCurrency } from '@/lib/utils'

export default function GetWorkPage() {
  return <AppShell title="Get Work">{(user) => <JobFeed profileId={user.profileId} />}</AppShell>
}

function JobFeed({ profileId }: { profileId: string }) {
  const [filter, setFilter] = useState({ category: '', search: '', urgent: false })
  const [jobs, setJobs] = useState<any[] | null>(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const q = new URLSearchParams({ category: filter.category, search: filter.search, urgent: String(filter.urgent) })
    let stale = false
    const timer = setTimeout(() => {
      api(`/api/jobs?${q}`)
        .then((d) => !stale && setJobs(d.jobs))
        .catch((e) => !stale && setNotice(e.message))
    }, 250)
    return () => { stale = true; clearTimeout(timer) }
  }, [filter])

  async function apply(jobId: string) {
    try {
      await api('/api/bookings', { jobId })
      setNotice('Applied. The hirer can now accept it. See Bookings.')
    } catch (e: any) {
      setNotice(e.message)
    }
  }

  return (
    <>
      <div className="card space-y-2">
        <select className="field" value={filter.category} onChange={(e) => setFilter({ ...filter, category: e.target.value })}>
          <option value="">All categories</option>
          {SKILLS.map((s) => <option key={s}>{s}</option>)}
        </select>
        <input className="field" placeholder="Search by title or city" value={filter.search} onChange={(e) => setFilter({ ...filter, search: e.target.value })} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={filter.urgent} onChange={(e) => setFilter({ ...filter, urgent: e.target.checked })} /> Urgent only
        </label>
      </div>
      {notice && <p className="notice">{notice}</p>}
      {jobs?.length === 0 && <p className="text-sm text-slate-500">No jobs found.</p>}
      {jobs?.map((job) => (
        <div key={job.id} className="card space-y-2">
          <div className="flex justify-between gap-2">
            <p className="font-bold">{job.title}</p>
            <p className="font-bold text-brand-blue">{formatCurrency(job.wageAmount)}</p>
          </div>
          <p className="text-sm text-slate-500">
            {job.category} · {job.location} · {job.timePeriod.replaceAll('_', ' ').toLowerCase()}
            {job.isUrgent && ' · urgent'}
          </p>
          <p className="text-xs text-slate-500">Posted by {job.hirer.name}</p>
          {job.hirer.profileId !== profileId && (
            <div className="grid grid-cols-2 gap-2">
              <Link className="btn-light" href={`/chat?with=${job.hirer.profileId}`}>Message</Link>
              <button className="btn" onClick={() => apply(job.id)}>Apply</button>
            </div>
          )}
        </div>
      ))}
    </>
  )
}
