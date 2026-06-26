const BASE = ''  // empty = uses CRA proxy to localhost:5000

export async function submitLead(data) {
  const res = await fetch(`${BASE}/api/leads/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Submission failed')
  return json
}

export async function fetchLeads() {
  const res = await fetch(`${BASE}/api/leads`)
  if (!res.ok) throw new Error('Failed to fetch leads')
  return res.json()
}

export async function fetchEmails() {
  const res = await fetch(`${BASE}/api/track/emails`)
  if (!res.ok) throw new Error('Failed to fetch emails')
  return res.json()
}

export async function fetchStats() {
  const res = await fetch(`${BASE}/api/track/stats`)
  if (!res.ok) throw new Error('Failed to fetch stats')
  return res.json()
}
