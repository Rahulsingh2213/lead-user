import { useState } from 'react'
import { ToastProvider } from './utils/toast'
import CaptureForm from './components/CaptureForm'
import LeadsPage from './components/LeadsPage'
import EmailsPage from './components/EmailsPage'
import DashboardPage from './components/DashboardPage'

const TABS = [
  { id: 'form',      label: 'Capture Form' },
  { id: 'leads',     label: 'Leads' },
  { id: 'emails',    label: 'Emails' },
  { id: 'dashboard', label: 'Dashboard' }
]

export default function App() {
  const [tab, setTab] = useState('form')

  return (
    <ToastProvider>
      <nav className="nav">
        <span className="nav-brand">Lead<span>Flow</span></span>
        {TABS.map(t => (
          <button
            key={t.id}
            className={`nav-tab${tab === t.id ? ' active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {tab === 'form'      && <div className="page"><CaptureForm /></div>}
      {tab === 'leads'     && <LeadsPage />}
      {tab === 'emails'    && <EmailsPage />}
      {tab === 'dashboard' && <DashboardPage />}
    </ToastProvider>
  )
}
