import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { verifyGstin } from './api/gst'
import { states, validationError } from './utils/gstin'
import './App.css'

export default function App() {
  const [gstin, setGstin] = useState('')
  const complete = gstin.length === 15
  const problem = complete ? validationError(gstin) : ''
  const lookup = useQuery({
    queryKey: ['gst-registration', gstin],
    enabled: complete && !problem,
    queryFn: ({ signal }) => verifyGstin(gstin, signal),
    retry: false,
    refetchOnWindowFocus: false,
  })
  const record = lookup.data?.data
  const status = record?.status || ''
  const warning = /cancelled|canceled|suspended|inactive/i.test(status)
  const fields = [
    ['Legal name', record?.legal_name],
    ['Trade name', record?.trade_name],
    ['State', record && states[record.state_code || gstin.slice(0, 2)]],
    ['PAN', record?.gstin.slice(2, 12)],
    ['Registration status', status],
  ]

  return (
    <main>
      <h1>Business profile</h1>
      <section aria-labelledby="verification">
        <h2 id="verification">GST verification</h2>
        <label htmlFor="gstin">GSTIN</label>
        <input id="gstin" value={gstin} maxLength={15} spellCheck={false}
          placeholder="24AAAGM0289C1ZP" autoComplete="off"
          aria-invalid={Boolean(problem)} aria-describedby="hint feedback"
          onChange={event => setGstin(event.target.value.trim().toUpperCase())} />
        <small id="hint">Enter all 15 characters to verify automatically.</small>
        <div id="feedback" aria-live="polite">
          {problem && <p className="error">{problem}</p>}
          {lookup.isFetching && <p>Checking registration…</p>}
          {lookup.isError && <p className="error">{lookup.error.message} <button onClick={() => lookup.refetch()}>Try again</button></p>}
          {lookup.isSuccess && <p>{lookup.data.source === 'cache' ? 'Loaded from the 24-hour cache.' : 'Retrieved from the GST provider.'}</p>}
          {warning && <p className="warning">Registration warning: {status}</p>}
        </div>
      </section>
      <section aria-labelledby="business">
        <h2 id="business">Business details</h2>
        <div className="fields">
          {fields.map(([label, value]) => (
            <label key={label}>{label}<input readOnly value={value || ''} placeholder={record ? 'Not provided' : '—'} /></label>
          ))}
          <label className="address">Registered address
            <textarea readOnly rows={3} value={record?.address || ''} placeholder={record ? 'Not provided' : '—'} />
          </label>
        </div>
      </section>
    </main>
  )
}
