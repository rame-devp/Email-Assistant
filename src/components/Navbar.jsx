/**
 * Navbar
 * Props:
 *   user: { name: string, email: string }
 *   status: 'ready' | 'processing'
 *   sidebarOpen: boolean
 *   onSidebarToggle: () => void
 */
export default function Navbar({ user, status, sidebarOpen, onSidebarToggle }) {
  const initial = user?.name ? user.name.charAt(0).toUpperCase() : '?'
  const isProcessing = status === 'processing'

  return (
    <header
      className="h-16 flex items-center px-4 gap-3 shrink-0 border-b"
      style={{ backgroundColor: 'rgba(223, 139, 174, 0.35)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', borderColor: '#df8bae', borderBottomWidth: '2px' }}
    >
      {/* Hamburger â€” visible only on mobile */}
      <button
        className="md:hidden p-2 rounded-lg text-rose-300 hover:text-[#f4b8d0] hover:bg-red-900/50 transition-colors duration-200"
        onClick={onSidebarToggle}
        aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
      >
        {sidebarOpen ? (
          /* X icon */
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          /* Hamburger icon */
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        )}
      </button>

      {/* Logo + App name */}
      <div className="flex items-center gap-2 flex-1 min-w-0 anim-fade-down">
        <img
          src="/logo.png"
          alt="ICST Logo"
          className="h-14 w-14 rounded object-contain shrink-0 anim-logo-breathe"
        />
        <div className="min-w-0">
          <h1 className="font-bold text-base leading-tight truncate" style={{ color: '#f4b8d0' }}>
            ICST Smart Email Assistant
          </h1>
          <p className="text-sm font-semibold leading-tight truncate" style={{ color: '#f4b8d0' }}>
            AI-powered academic communication
          </p>
        </div>
      </div>

      {/* Status badge */}
      <div className="flex items-center gap-1.5 shrink-0 anim-fade-down delay-100">
        <span
          className={`inline-block w-2 h-2 rounded-full ${
            isProcessing ? 'bg-yellow-400 animate-pulse' : 'bg-green-400'
          }`}
        />
        <span className="text-xs text-slate-300 hidden sm:inline">
          {isProcessing ? 'Online / Processing' : 'Online / Ready'}
        </span>
      </div>

      {/* User avatar */}
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 select-none anim-fade-down delay-200 transition-transform duration-200 hover:scale-110"
        style={{ backgroundColor: '#df8bae', color: '#4a0820' }}
        title={user?.name}
      >
        {initial}
      </div>
    </header>
  )
}
