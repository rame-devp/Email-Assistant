import { useAppContext } from '../context/AppContext'
import { removeItem, setItem } from '../utils/storage'

// Dark text for light card backgrounds
const TEXT_DARK = '#4a0820'
const TEXT_MID = '#6d1030'
const ACCENT = '#df8bae'

export default function SettingsPanel({ onLogout }) {
  const { state, dispatch } = useAppContext()
  const { user, theme, notificationsEnabled } = state

  function handleThemeToggle() {
    const next = theme === 'dark' ? 'light' : 'dark'
    dispatch({ type: 'SET_THEME', payload: next })
    setItem('icst_theme', next)
  }

  function handleNotificationsToggle() {
    const next = !notificationsEnabled
    dispatch({ type: 'SET_NOTIFICATIONS', payload: next })
    setItem('icst_notifications', next.toString())
  }

  function handleLogout() {
    dispatch({ type: 'LOGOUT' })
    removeItem('icst_user')
    removeItem('icst_history')
    removeItem('icst_theme')
    removeItem('icst_notifications')
    onLogout()
  }

  const cardStyle = {
    backgroundColor: 'rgba(223, 139, 174, 0.35)',
    backdropFilter: 'blur(14px)',
    WebkitBackdropFilter: 'blur(14px)',
    borderColor: ACCENT,
  }

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="max-w-2xl mx-auto flex flex-col gap-6">

        <div className="anim-fade-down">
          <h2 className="text-2xl font-bold" style={{ color: '#f4b8d0' }}>Settings</h2>
          <p className="text-base font-semibold mt-1" style={{ color: '#df8bae' }}>Manage your profile and preferences</p>
        </div>

        {/* Profile */}
        <section className="rounded-2xl border card-glow p-6 anim-fade-up delay-100" style={cardStyle}>
          <h3 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: TEXT_MID }}>Profile</h3>
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 hover:scale-110"
              style={{ backgroundColor: '#4a0820', boxShadow: '0 0 16px rgba(74,8,32,0.4)' }}
            >
              <span className="text-xl font-bold" style={{ color: '#f4b8d0' }}>
                {user?.name ? user.name.charAt(0).toUpperCase() : '?'}
              </span>
            </div>
            <div className="min-w-0">
              <p className="font-bold text-base truncate" style={{ color: TEXT_DARK }}>{user?.name || '—'}</p>
              <p className="text-sm truncate" style={{ color: TEXT_MID }}>{user?.email || '—'}</p>
            </div>
          </div>
        </section>

        {/* Preferences */}
        <section className="rounded-2xl border card-glow p-6 anim-fade-up delay-200" style={cardStyle}>
          <h3 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: TEXT_MID }}>Preferences</h3>
          <div className="flex flex-col gap-4">

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-base font-bold" style={{ color: TEXT_DARK }}>Notifications</p>
                <p className="text-sm font-medium mt-0.5" style={{ color: TEXT_MID }}>In-app notification messages</p>
              </div>
              <button
                onClick={handleNotificationsToggle}
                role="switch"
                aria-checked={notificationsEnabled}
                aria-label="Toggle notifications"
                className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2"
                style={{ backgroundColor: notificationsEnabled ? '#4a0820' : ACCENT }}
              >
                <span className={[
                  'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform duration-200',
                  notificationsEnabled ? 'translate-x-5' : 'translate-x-0',
                ].join(' ')} />
              </button>
            </div>
          </div>
        </section>

        {/* Session */}
        <section className="rounded-2xl border card-glow p-6 anim-fade-up delay-300" style={cardStyle}>
          <h3 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: TEXT_MID }}>Session</h3>
          <button
            onClick={handleLogout}
            className="send-btn flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold focus:outline-none focus:ring-2"
            style={{ backgroundColor: '#4a0820', color: '#f4b8d0' }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = ACCENT; e.currentTarget.style.color = TEXT_DARK }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#4a0820'; e.currentTarget.style.color = '#f4b8d0' }}
          >
            <LogoutIcon />
            Sign out
          </button>
          <p className="text-xs mt-2" style={{ color: TEXT_MID }}>This will clear your session and return you to the login page.</p>
        </section>

      </div>
    </main>
  )
}

function LogoutIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
      <polyline points="16 17 21 12 16 7"/>
      <line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  )
}
