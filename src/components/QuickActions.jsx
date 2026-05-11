const QUICK_ACTIONS = [
  { label: 'Draft Email',  icon: '✉️', prompt: 'Please help me draft a professional email for...', tiltClass: 'qa-tilt-1' },
  { label: 'Summarize',    icon: '📝', prompt: 'Please summarize the following content:...',        tiltClass: 'qa-tilt-2' },
  { label: 'Rewrite',      icon: '✏️', prompt: 'Please rewrite the following message to be more professional:...', tiltClass: 'qa-tilt-3' },
  { label: 'Announcement', icon: '📢', prompt: 'Please help me compose an announcement for...',    tiltClass: 'qa-tilt-4' },
]

export default function QuickActions({ onSelect }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {QUICK_ACTIONS.map(({ label, icon, prompt, tiltClass }, i) => (
        <button
          key={label}
          onClick={() => onSelect(prompt)}
          className={`${tiltClass} flex flex-col items-center gap-2 rounded-xl border px-4 py-5 text-center focus:outline-none focus:ring-2 anim-fade-up`}
          style={{
            backgroundColor: 'rgba(223, 139, 174, 0.25)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            borderColor: '#df8bae',
            animationDelay: `${0.15 + i * 0.08}s`,
            transformStyle: 'preserve-3d',
          }}
          onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'rgba(223, 139, 174, 0.5)' }}
          onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'rgba(223, 139, 174, 0.25)' }}
        >
          <span className="text-2xl" aria-hidden="true">{icon}</span>
          <span className="text-base font-bold" style={{ color: '#4a0820' }}>{label}</span>
        </button>
      ))}
    </div>
  )
}
