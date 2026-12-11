'use client'

import { useCallback, useEffect, useState } from 'react'
import { AppShell } from '@/components/layout/nav'
import { api, formatCurrency } from '@/lib/utils'

export default function WalletPage() {
  return <AppShell title="Wallet">{(user, reload) => <Wallet user={user} reload={reload} />}</AppShell>
}

function Wallet({ user, reload }: { user: any; reload: () => void }) {
  const [transactions, setTransactions] = useState<any[]>([])
  const [notice, setNotice] = useState('')
  const wallet = user.wallet

  const load = useCallback(() => api('/api/transactions').then((d) => setTransactions(d.transactions)).catch((e) => setNotice(e.message)), [])
  useEffect(() => { load() }, [load])

  async function addFunds() {
    try {
      await api('/api/wallet', { amount: 5000 })
      reload()
      load()
    } catch (e: any) {
      setNotice(e.message)
    }
  }

  function downloadPassbook() {
    const rows = transactions.map((t) => `${new Date(t.createdAt).toLocaleDateString('en-IN')}  ${t.type}  ${t.amount}`)
    const text = [`WORKBRIDGE PASSBOOK (demo, not a financial statement)`, `${user.name} (${user.profileId})`, `Total earnings: ${wallet?.totalEarnings}`, '', ...rows].join('\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
    link.download = `passbook-${user.profileId}.txt`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <>
      <p className="notice">Demo wallet. No real money moves and no bank is connected.</p>
      <div className="grid grid-cols-3 gap-2">
        {[['Available', wallet?.availableBalance], ['In escrow', wallet?.escrowBalance], ['Earned', wallet?.totalEarnings]].map(([label, value]) => (
          <div key={label} className="card">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="font-bold">{formatCurrency(value)}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button className="btn" onClick={addFunds}>Add ₹5,000 demo funds</button>
        <button className="btn-light" onClick={downloadPassbook}>Download passbook</button>
      </div>
      {notice && <p className="notice">{notice}</p>}
      <div className="card divide-y divide-slate-100">
        {transactions.length === 0 && <p className="text-sm text-slate-500">No transactions yet.</p>}
        {transactions.map((t) => (
          <div key={t.id} className="py-2 flex justify-between gap-3 text-sm">
            <span>{t.description || t.type}</span>
            <span className="font-semibold">{formatCurrency(t.amount)}</span>
          </div>
        ))}
      </div>
    </>
  )
}
