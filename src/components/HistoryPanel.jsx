// Inline SVG icons â€” no external icon library needed
function TrashIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
      <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
    </svg>
  )
}
function ClockIcon({ size = 16 }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  )
}
function MailIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="2,4 12,13 22,4"/>
    </svg>
  )
}
function FileTextIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/>
      <line x1="16" y1="17" x2="8" y2="17"/>
    </svg>
  )
}
function ListIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/>
      <line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/>
      <line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
    </svg>
  )
}
function AlignLeftIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/>
      <line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/>
    </svg>
  )
}

const TYPE_LABELS = {
  email: 'Email',
  'Email Draft': 'Email Draft',
  summary: 'Summary',
  text: 'Text',
  keyvalue: 'Key-Value',
}

const TYPE_COLORS = {
  email: 'bg-red-900 text-red-200',
  'Email Draft': 'bg-red-950 text-red-200',
  summary: 'bg-red-800 text-red-100',
  text: 'bg-red-900/60 text-red-200',
  keyvalue: 'bg-red-950 text-red-200',
}

const TYPE_ICONS = {
  email: MailIcon,
  'Email Draft': MailIcon,
  summary: ListIcon,
  text: AlignLeftIcon,
  keyvalue: FileTextIcon,
}

function formatTimestamp(ts) {
  const date = new Date(ts)
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * HistoryPanel
 * Props:
 *   entries: HistoryEntry[]
 *   onSelect: (entry: HistoryEntry) => void
 *   onDelete: (id: string) => void
 * Requirements: 8.2, 8.3, 8.5
 */
export default function HistoryPanel({ entries = [], onSelect, onDelete }) {
  const sorted = [...entries].sort((a, b) => b.timestamp - a.timestamp)

  if (sorted.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center px-6 py-12">
        <span className="text-slate-600 mb-4"><ClockIcon size={48} /></span>
        <p className="text-red-200/70 text-base">
          No history yet. Start a conversation to see your history here.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 p-4">
      <h2 className="text-lg font-bold mb-1" style={{ color: '#8f0c38' }}>History</h2>
      <ul className="flex flex-col gap-2">
        {sorted.map((entry) => {
          const Icon = TYPE_ICONS[entry.responseType] ?? FileTextIcon
          const badgeClass = TYPE_COLORS[entry.responseType] ?? TYPE_COLORS.text

          return (
            <li
              key={entry.id}
              className="group flex items-start gap-3 rounded-xl shadow-sm border border-white/20 p-4 cursor-pointer hover:shadow-md hover:border-white/25 transition-all duration-150 border-l-4"
              style={{ backgroundColor: 'rgba(127, 9, 55, 0.75)', borderLeftColor: '#f87171' }}
              onClick={() => onSelect?.(entry)}
            >
              {/* Icon */}
              <div className="mt-0.5 shrink-0 text-red-300">
                <Icon />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate" style={{ color: '#8f0c38' }}>{entry.prompt}</p>
                <p className="text-xs text-red-300/80 mt-0.5 line-clamp-2">{entry.preview}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${badgeClass}`}>
                    {TYPE_LABELS[entry.responseType] ?? entry.responseType}
                  </span>
                  <span className="text-xs text-red-300/70 flex items-center gap-1">
                    <ClockIcon size={12} />
                    {formatTimestamp(entry.timestamp)}
                  </span>
                </div>
              </div>

              {/* Delete button */}
              <button
                className="shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-900/30 transition-all duration-150"
                aria-label="Delete history entry"
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete?.(entry.id)
                }}
              >
                <TrashIcon />
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
