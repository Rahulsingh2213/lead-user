import { useState, useEffect } from 'react'
import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, Tooltip
} from 'chart.js'
import { fetchLeads, fetchStats } from '../utils/api'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)

export default function DashboardPage() {
  const [stats, setStats]     = useState(null)
  const [leads, setLeads]     = useState([])
  const [loading, setLoading] = useState(true)

  async function load() {
    const [s, l] = await Promise.all([fetchStats(), fetchLeads()])
    setStats(s)
    setLeads(l)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  if (loading) return <div className="page"><div className="empty"><p>Loading dashboard…</p></div></div>

  // AI breakdown
  const cats = {}
  const pris = { High: 0, Medium: 0, Low: 0 }
  leads.filter(l => l.ai?.category).forEach(l => {
    cats[l.ai.category] = (cats[l.ai.category] || 0) + 1
    const p = l.ai.priority || 'Medium'
    pris[p] = (pris[p] || 0) + 1
  })
  const classified = leads.filter(l => l.ai?.category).length

  const chartData = {
    labels: ['Total Leads', 'Emails Sent', 'Emails Opened', 'Links Clicked'],
    datasets: [{
      data: [
        stats?.totalLeads   ?? 0,
        stats?.totalSent    ?? 0,
        stats?.totalOpened  ?? 0,
        stats?.totalClicked ?? 0
      ],
      backgroundColor: ['#e6f1fb', '#b5d4f4', '#c0dd97', '#eeedfe'],
      borderColor:     ['#2a78d6', '#185fa5', '#3b6d11', '#534ab7'],
      borderWidth: 1.5,
      borderRadius: 6
    }]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: { beginAtZero: true, ticks: { stepSize: 1, font: { size: 11 } }, grid: { color: 'rgba(0,0,0,0.05)' } },
      x: { ticks: { font: { size: 12 } }, grid: { display: false } }
    }
  }

  const priorityRows = [
    ['High',   'var(--danger)'],
    ['Medium', 'var(--warning)'],
    ['Low',    'var(--success)']
  ]

  return (
    <div className="page">
      {/* Metrics */}
      <div className="metric-grid">
        <div className="metric accent">
          <div className="metric-label">Total leads</div>
          <div className="metric-value">{stats?.totalLeads ?? 0}</div>
        </div>
        <div className="metric">
          <div className="metric-label">Emails sent</div>
          <div className="metric-value">{stats?.totalSent ?? 0}</div>
          <div className="metric-sub">one per lead</div>
        </div>
        <div className="metric success">
          <div className="metric-label">Emails opened</div>
          <div className="metric-value">{stats?.totalOpened ?? 0}</div>
        </div>
        <div className="metric warning">
          <div className="metric-label">Open rate</div>
          <div className="metric-value">{stats?.openRate ?? 0}%</div>
        </div>
        <div className="metric pro">
          <div className="metric-label">Links clicked</div>
          <div className="metric-value">{stats?.totalClicked ?? 0}</div>
        </div>
        <div className="metric">
          <div className="metric-label">Click rate</div>
          <div className="metric-value" style={{ color: 'var(--pro)' }}>{stats?.clickRate ?? 0}%</div>
        </div>
      </div>

      {/* Funnel chart */}
      <div className="card">
        <div className="card-title" style={{ marginBottom: 16 }}>Engagement funnel</div>
        <div className="chart-wrap">
          <Bar data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* AI breakdown */}
      <div className="card">
        <div className="card-title" style={{ marginBottom: 16 }}>AI lead classification breakdown</div>
        {classified === 0 ? (
          <div className="empty" style={{ padding: '24px 0' }}>
            <div className="empty-icon">🤖</div>
            <p>No classified leads yet.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 14 }}>By category</div>
              {Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([cat, count]) => {
                const pct = Math.round(count / classified * 100)
                return (
                  <div key={cat} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 13 }}>{cat}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{count} · {pct}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: pct + '%' }} />
                    </div>
                  </div>
                )
              })}
            </div>

            <div>
              <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 14 }}>By priority</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                <span className="badge badge-danger">High: {pris.High}</span>
                <span className="badge badge-warning">Medium: {pris.Medium}</span>
                <span className="badge badge-success">Low: {pris.Low}</span>
              </div>
              {priorityRows.map(([p, color]) => {
                const pct = classified ? Math.round((pris[p] || 0) / classified * 100) : 0
                return (
                  <div key={p} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 13 }}>{p}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{pris[p] || 0} · {pct}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: pct + '%', background: color }} />
                    </div>
                  </div>
                )
              })}
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 12 }}>
                {classified} of {leads.length} leads classified by AI
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
