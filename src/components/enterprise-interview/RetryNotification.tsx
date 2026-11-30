'use client'
import { useState } from 'react'

export function RetryNotification({ id }: { id: string }) {
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  async function retry() {
    setBusy(true)
    try {
      const response = await fetch('/api/admin/enterprise-interviews/retry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
      const result = await response.json()
      setStatus(response.ok && result.notification === 'ACCEPTED' ? 'Accepted by email service.' : 'Not sent yet. Retry is available after five minutes; check mail configuration if it keeps failing.')
    } catch { setStatus('Could not retry. Please try again.') } finally { setBusy(false) }
  }
  return <div><button onClick={retry} disabled={busy} className="min-h-11 rounded-xl border border-orange-300/40 px-4 py-2 text-sm text-orange-200">{busy ? 'Retrying…' : 'Retry notification to Ronnie'}</button>{status && <p className="pt-2 text-sm" role="status">{status}</p>}</div>
}
