'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, Video as VideoIcon, Image as ImageIcon, FileText, ArrowLeft, Plus, Smartphone } from 'lucide-react'
import { TopHeader, BottomNav, NAV_ITEMS } from '@/components/layout/nav'

const MEDIA_TYPES = [
  { value: 'VIDEO', label: 'Skill Reel (Video)', icon: VideoIcon },
  { value: 'IMAGE', label: 'Work Photo (Image)', icon: ImageIcon },
  { value: 'TEXT', label: 'Written Work Log', icon: FileText },
]

export default function VideoUploadPage() {
  const router = useRouter()
  const [mediaType, setMediaType] = useState('VIDEO')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [skillTag, setSkillTag] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [voiceText, setVoiceText] = useState('')

  const handleLogout = () => {
    document.cookie = 'wb_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
    router.push('/login')
  }

  const back = () => router.back()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null
    setFile(f)
    if (f) setPreview(URL.createObjectURL(f))
  }

  const handleSubmit = async (e: FormData) => {
    setLoading(true)
    let mediaUrl = preview || ''
    if (file && !preview) {
      mediaUrl = URL.createObjectURL(file)
    }
    try {
      const res = await fetch('/api/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mediaType,
          title,
          description,
          skillTag,
          mediaUrl,
          thumbnailUrl: mediaType === 'VIDEO' ? preview : undefined,
          isPublic: true,
        }),
      })
      if (!res.ok) throw new Error('Upload failed')
      setLoading(false)
      router.push('/profile')
    } catch (err) {
      setLoading(false)
      alert('Upload failed')
    }
  }

  const startVoiceToText = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Voice input not supported in this browser')
      return
    }
    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const rec = new SpeechRecognition()
    rec.lang = 'en-IN'
    rec.interimResults = false
    rec.maxAlternatives = 1
    rec.onresult = (e: any) => {
      setVoiceText(e.results[0][0].transcript)
      setDescription(e.results[0][0].transcript)
    }
    rec.start()
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-14 pb-20">
      <TopHeader user={{ profileId: 'WB-USER' }} onBack={back} onLogout={handleLogout} />
      <main className="max-w-xl mx-auto px-4 py-4 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Upload Skill Media</h2>
          <p className="text-slate-500 text-sm mb-4">Add proof of work — videos, photos, or written logs.</p>

          <div className="flex gap-2 mb-4">
            {MEDIA_TYPES.map((m) => (
              <button
                key={m.value}
                onClick={() => setMediaType(m.value)}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition',
                  mediaType === m.value
                    ? 'bg-brand-blue text-white border-brand-blue'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                )}
              >
                <m.icon className="w-4 h-4" /> {m.label}
              </button>
            ))}
          </div>

          <form action={handleSubmit} className="space-y-3">
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-500 block">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue outline-none text-sm"
                placeholder="e.g. Home Wiring Repair Reel"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-500 block">Description / Work Log</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue outline-none text-sm"
                placeholder="Describe the work you did..."
              />
              <button
                type="button"
                onClick={startVoiceToText}
                className="w-full py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-600 hover:bg-slate-50 transition flex items-center justify-center gap-1 mt-1"
              >
                <Smartphone className="w-3 h-3 mr-1" /> Voice-to-Text
              </button>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-500 block">Skill Tag</label>
              <input
                value={skillTag}
                onChange={(e) => setSkillTag(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-brand-blue outline-none text-sm"
                placeholder="e.g. Electrician, Wiring"
              />
            </div>

            {mediaType === 'TEXT' ? (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <p className="text-sm text-slate-500">Written work log saved as text entry.</p>
              </div>
            ) : (
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-500 block flex items-center gap-2 cursor-pointer group">
                  <Plus className="w-4 h-4 text-brand-blue" />
                  <span className="text-sm text-slate-700">Choose {mediaType === 'VIDEO' ? 'video' : 'image'} file</span>
                </label>
                <input
                  type="file"
                  accept={mediaType === 'VIDEO' ? 'video/*' : 'image/*'}
                  className="hidden"
                  onChange={handleFileChange}
                />
                {preview && (
                  <div className="relative">
                    {mediaType === 'VIDEO' ? (
                      <video className="w-full h-40 rounded-xl object-cover bg-slate-100" src={preview} />
                    ) : (
                      <img className="w-full h-40 rounded-xl object-cover bg-slate-100" src={preview} alt="preview" />
                    )}
                    <button
                      type="button"
                      onClick={() => { setFile(null); setPreview(null) }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition"
                    >
                      <span className="w-3 h-3 text-[10px]">✕</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !title || (mediaType !== 'TEXT' && !file)}
              className="w-full py-3.5 rounded-xl bg-brand-blue text-white font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-600 transition flex items-center justify-center gap-2"
            >
              <Upload className="w-4 h-4" />
              {loading ? 'Uploading...' : `Publish ${mediaType === 'VIDEO' ? 'Reel' : mediaType === 'IMAGE' ? 'Photo' : 'Log'}`}
            </button>
          </form>
        </div>
      </main>
      <BottomNav activeKey={NAV_ITEMS[2].key} />
    </div>
  )
}

function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}
