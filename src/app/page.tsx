import Link from 'next/link'

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-4xl font-bold text-brand-blue">WorkBridge</h1>
      <p className="mt-3 max-w-md text-lg text-slate-600">
        Skill-first work and hiring for daily wage workers, tradespeople and the people who hire them. No resume needed.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/register" className="btn">Create account</Link>
        <Link href="/login" className="btn-light">Sign in</Link>
      </div>
      <p className="mt-6 text-xs text-slate-400">Demo project. Wallet money is not real.</p>
    </main>
  )
}
