import { useState } from 'react'
import { useAppContext } from '../context/AppContext'
import Navbar from './Navbar'
import Sidebar from './Sidebar'
import WorkspaceArea from './WorkspaceArea'
import HistoryPanel from './HistoryPanel'
import SettingsPanel from './SettingsPanel'
import DocumentScanner from './DocumentScanner'

/**
 * Dashboard
 * Props:
 *   user: { name: string, email: string }
 *   onLogout: () => void
 *
 * Manages:
 *   activeView: 'home' | 'history' | 'settings' | ...
 *   sidebarOpen: boolean (mobile drawer state)
 */
export default function Dashboard({ user, onLogout }) {
  const { state, dispatch } = useAppContext()
  const [activeView, setActiveView] = useState('home')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selectedHistoryEntry, setSelectedHistoryEntry] = useState(null)

  function handleNavigate(view) {
    setActiveView(view)
  }

  function handleSidebarToggle() {
    setSidebarOpen((prev) => !prev)
  }

  function handleDeleteHistory(id) {
    dispatch({ type: 'DELETE_HISTORY', payload: id })
  }

  function handleSelectHistory(entry) {
    setSelectedHistoryEntry(entry)
    setActiveView('home')
  }

  function renderMainContent() {
    if (activeView === 'scanner') {
      return <DocumentScanner user={user} />
    }
    if (activeView === 'settings') {
      return <SettingsPanel onLogout={onLogout} />
    }
    if (activeView === 'history') {
      return (
        <main className="flex-1 overflow-y-auto">
          <HistoryPanel
            entries={state.history}
            onSelect={handleSelectHistory}
            onDelete={handleDeleteHistory}
          />
        </main>
      )
    }
    // Default: home / workspace (also handles 'drafts', 'summaries', 'announcements')
    return <WorkspaceArea user={user} onLogout={onLogout} initialEntry={selectedHistoryEntry} />
  }

  return (
    <div
      className="flex flex-col h-screen overflow-hidden bg-cover bg-center bg-no-repeat bg-glow"
      style={{ backgroundImage: 'url(/Background.png)' }}
    >
      {/* Top Navbar */}
      <Navbar
        user={user}
        status={state.assistantStatus}
        sidebarOpen={sidebarOpen}
        onSidebarToggle={handleSidebarToggle}
      />

      {/* Body: Sidebar + main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          activeView={activeView}
          onNavigate={handleNavigate}
          isOpen={sidebarOpen}
          onToggle={handleSidebarToggle}
        />

        {/* Main content area â€” routed by activeView */}
        {renderMainContent()}
      </div>
    </div>
  )
}
