'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AppShell } from '@/components/layout/nav'
import { api } from '@/lib/utils'

export default function UploadPage() {
  return <AppShell title="Add proof of work">{() => <Upload />}</AppShell>
}

// Shrinks a photo in the browser so it fits in the database without a file store.
async function shrink(file: File): Promise<string> {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, 900 / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.7)
}

function Upload() {
  const router = useRouter()
  const [mediaType, setMediaType] = useState('IMAGE')
  const [mediaUrl, setMediaUrl] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    try {
      await api('/api/portfolio', { ...Object.fromEntries(new FormData(e.currentTarget)), mediaType, mediaUrl })
      router.push('/profile')
    } catch (err: any) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-3">
      <select className="field" value={mediaType} onChange={(e) => { setMediaType(e.target.value); setMediaUrl('') }}>
        <option value="IMAGE">Work photo</option>
        <option value="VIDEO">Video link</option>
        <option value="TEXT">Written work log</option>
      </select>
      <input className="field" name="title" required placeholder="Title" />
      <textarea className="field" name="description" rows={3} placeholder="What did you do?" />
      <input className="field" name="skillTag" placeholder="Skill tag" />
      {mediaType === 'IMAGE' && (
        <input
          type="file"
          accept="image/*"
          required
          className="text-sm"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) shrink(file).then(setMediaUrl).catch(() => setError('That file could not be read as an image'))
          }}
        />
      )}
      {mediaType === 'VIDEO' && (
        <input className="field" type="url" required placeholder="https://youtube.com/…" value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} />
      )}
      {error && <p className="notice">{error}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? 'Saving…' : 'Publish'}</button>
    </form>
  )
}
