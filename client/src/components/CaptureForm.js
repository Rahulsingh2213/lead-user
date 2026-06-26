import { useState } from 'react'
import { submitLead } from '../utils/api'
import { useToast } from '../utils/toast'

const EMPTY = { name: '', email: '', phone: '', company: '', requirement: '' }

export default function CaptureForm() {
  const toast  = useToast()
  const [form, setForm]       = useState(EMPTY)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [result, setResult]   = useState(null)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!form.name || !form.email || !form.phone || !form.requirement) {
      setError('Please fill in all required fields.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Enter a valid email address.')
      return
    }
    setLoading(true)
    try {
      const res = await submitLead(form)
      setResult({ ...res, email: form.email, name: form.name, requirement: form.requirement })
      setForm(EMPTY)
      toast('Lead saved & email sent to ' + form.email, 'success')
    } catch (err) {
      setError(err.message)
      toast(err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  const priorityClass = {
    High: 'badge-danger', Medium: 'badge-warning', Low: 'badge-success'
  }

  return (
    <div>
      {/* Form card */}
      <div className="card">
        <div className="card-title">Submit your requirements</div>
        <div className="card-sub">We'll send you a personalized response with next steps</div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Full name *</label>
              <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Rahul Sharma" />
            </div>
            <div className="form-group">
              <label>Email address *</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="rahul@company.com" />
            </div>
            <div className="form-group">
              <label>Phone number *</label>
              <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="9876543210" />
            </div>
            <div className="form-group">
              <label>Company name</label>
              <input value={form.company} onChange={e => set('company', e.target.value)} placeholder="ABC Pvt Ltd (optional)" />
            </div>
            <div className="form-group full">
              <label>Requirement / Message *</label>
              <textarea value={form.requirement} onChange={e => set('requirement', e.target.value)} placeholder="Describe what you're looking for — e.g. I need a chatbot for my website" />
            </div>
          </div>

          {error && <p style={{ color: 'var(--danger)', fontSize: 13, marginTop: 10 }}>{error}</p>}

          <div style={{ marginTop: 16 }}>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? <><span className="spinner" /> Processing…</> : 'Submit →'}
            </button>
          </div>
        </form>
      </div>

      {/* Success card */}
      {result && (
        <div className="card" style={{ borderColor: 'var(--success)' }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%', background: 'var(--success-bg)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0
            }}>✓</div>
            <div style={{ flex: 1 }}>
              <div className="card-title">Lead captured — email sent</div>
              <div className="card-sub" style={{ marginBottom: 14 }}>
                A personalized email was sent to <strong>{result.email}</strong>
              </div>

              {/* Email preview */}
              <div className="email-preview">
                <div className="email-preview-header">
                  <div><span>From:</span> noreply@leadflow.io</div>
                  <div><span>To:</span> {result.email}</div>
                  <div><span>Subject:</span> We received your requirement, {result.name.split(' ')[0]}</div>
                </div>
                <p>Hi {result.name.split(' ')[0]},</p><br />
                <p>Thank you for reaching out. We received your requirement:</p><br />
                <p><strong>"{result.requirement.slice(0, 100)}{result.requirement.length > 100 ? '…' : ''}"</strong></p><br />
                <p>Our team will review it and get back to you within 24 hours.</p><br />
                <p style={{ color: 'var(--accent)', textDecoration: 'underline', cursor: 'pointer' }}>
                  Learn more about our services → <span style={{ fontSize: 11, color: 'var(--text-3)' }}>(tracked link)</span>
                </p><br />
                <p>Regards,<br />The LeadFlow Team</p>
              </div>

              {/* AI result */}
              {result.aiResult && (
                <div className="ai-panel">
                  <div className="ai-panel-title">🤖 AI classification result</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    <span className="badge badge-pro">{result.aiResult.category}</span>
                    <span className={`badge ${priorityClass[result.aiResult.priority] || 'badge-gray'}`}>
                      Priority: {result.aiResult.priority}
                    </span>
                    <span className="badge badge-accent">
                      Confidence: {result.aiResult.confidence}%
                    </span>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 8 }}>{result.aiResult.summary}</p>
                  {result.aiResult.tags?.length > 0 && (
                    <div style={{ marginTop: 6 }}>
                      {result.aiResult.tags.map(t => <span key={t} className="tag">{t}</span>)}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
