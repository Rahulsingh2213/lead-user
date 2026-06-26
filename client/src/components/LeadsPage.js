import { useState, useEffect } from 'react'
import { fetchLeads } from '../utils/api'

const priorityClass = { High: 'badge-danger', Medium: 'badge-warning', Low: 'badge-success' }

function fmt(iso) {
  return new Date(iso).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function LeadsPage() {
  const [leads, setLeads]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  useEffect(() => {
    fetchLeads()
      .then(setLeads)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="page"><div className="empty"><p>Loading leads…</p></div></div>
  if (error)   return <div className="page"><div className="empty"><p style={{ color: 'var(--danger)' }}>{error}</p></div></div>

  return (
    <div className="page">
      <div className="card">
        <div className="section-head">
          <div>
            <div className="card-title">All leads</div>
            <div style={{ fontSize: 13, color: 'var(--text-2)' }}>
              {leads.length} submission{leads.length !== 1 ? 's' : ''}
            </div>
          </div>
          <button className="btn btn-outline btn-sm" onClick={() => fetchLeads().then(setLeads)}>
            ↻ Refresh
          </button>
        </div>

        {leads.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">📋</div>
            <p>No leads yet. Submit the form to get started.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Company</th>
                  <th>Requirement</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {leads.map(l => (
                  <tr key={l._id}>
                    <td>
                      <strong>{l.name}</strong>
                      <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{l.phone}</div>
                    </td>
                    <td style={{ color: 'var(--accent)' }}>{l.email}</td>
                    <td>{l.company || '—'}</td>
                    <td style={{ maxWidth: 200 }}>
                      <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12, color: 'var(--text-2)' }}>
                        {l.requirement}
                      </div>
                    </td>
                    <td>{l.ai?.category ? <span className="badge badge-pro" style={{ fontSize: 10 }}>{l.ai.category}</span> : '—'}</td>
                    <td>
                      {l.ai?.priority
                        ? <span className={`badge ${priorityClass[l.ai.priority] || 'badge-gray'}`} style={{ fontSize: 10 }}>{l.ai.priority}</span>
                        : '—'
                      }
                    </td>
                    <td style={{ fontSize: 11, color: 'var(--text-3)', whiteSpace: 'nowrap' }}>{fmt(l.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
