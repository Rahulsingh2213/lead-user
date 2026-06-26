import { useState, useEffect } from 'react'
import { fetchEmails, fetchStats } from '../utils/api'

function fmt(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function EmailsPage() {
  const [emails, setEmails]   = useState([])
  const [stats, setStats]     = useState(null)
  const [loading, setLoading] = useState(true)

  async function load() {
    try {
      const [e, s] = await Promise.all([fetchEmails(), fetchStats()])
      setEmails(e)
      setStats(s)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  if (loading) return <div className="page"><div className="empty"><p>Loading…</p></div></div>

  return (
    <div className="page">
      {/* Metrics */}
      <div className="metric-grid">
        <div className="metric accent">
          <div className="metric-label">Emails sent</div>
          <div className="metric-value">{stats?.totalSent ?? 0}</div>
        </div>
        <div className="metric success">
          <div className="metric-label">Opened</div>
          <div className="metric-value">{stats?.totalOpened ?? 0}</div>
        </div>
        <div className="metric warning">
          <div className="metric-label">Open rate</div>
          <div className="metric-value">{stats?.openRate ?? 0}%</div>
        </div>
        <div className="metric pro">
          <div className="metric-label">Link clicks</div>
          <div className="metric-value">{stats?.totalClicked ?? 0}</div>
        </div>
        <div className="metric">
          <div className="metric-label">Click rate</div>
          <div className="metric-value" style={{ color: 'var(--pro)' }}>{stats?.clickRate ?? 0}%</div>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="section-head">
          <div>
            <div className="card-title">Email log</div>
            <div style={{ fontSize: 13, color: 'var(--text-2)' }}>Individual open and click tracking per recipient</div>
          </div>
          <button className="btn btn-outline btn-sm" onClick={load}>↻ Refresh</button>
        </div>

        {emails.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">📧</div>
            <p>No emails sent yet.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Recipient</th>
                  <th>Sent</th>
                  <th>Status</th>
                  <th>Opens</th>
                  <th>Clicks</th>
                  <th>First opened</th>
                  <th>First clicked</th>
                </tr>
              </thead>
              <tbody>
                {emails.map(e => (
                  <tr key={e._id}>
                    <td>
                      <strong>{e.recipientName}</strong>
                      <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{e.recipientEmail}</div>
                    </td>
                    <td style={{ fontSize: 11, color: 'var(--text-3)' }}>{fmt(e.sentAt)}</td>
                    <td>
                      {e.opened
                        ? <span className="badge badge-success">Opened</span>
                        : <span className="badge badge-gray">Sent</span>
                      }
                    </td>
                    <td><strong>{e.openCount}</strong></td>
                    <td><strong style={{ color: 'var(--pro)' }}>{e.clickCount}</strong></td>
                    <td style={{ fontSize: 11, color: 'var(--text-3)' }}>{fmt(e.openedAt)}</td>
                    <td style={{ fontSize: 11, color: 'var(--text-3)' }}>{fmt(e.clickedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* How tracking works */}
      <div className="card" style={{ borderStyle: 'dashed' }}>
        <div className="card-title" style={{ marginBottom: 10 }}>How tracking works</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, fontSize: 13, color: 'var(--text-2)' }}>
          <div>
            <strong style={{ color: 'var(--text)' }}>👁 Open tracking</strong>
            <p style={{ marginTop: 4, lineHeight: 1.6 }}>
              Each email contains a hidden 1×1 pixel image. When the recipient's email client loads images,
              it calls <code style={{ fontSize: 11, background: 'var(--bg)', padding: '1px 5px', borderRadius: 4 }}>/api/track/open/:trackId</code> which records the open event in MongoDB.
            </p>
          </div>
          <div>
            <strong style={{ color: 'var(--text)' }}>🔗 Click tracking</strong>
            <p style={{ marginTop: 4, lineHeight: 1.6 }}>
              The CTA button in the email points to <code style={{ fontSize: 11, background: 'var(--bg)', padding: '1px 5px', borderRadius: 4 }}>/api/track/click/:trackId</code>.
              That endpoint records the click, then immediately redirects the user to your actual destination URL.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
