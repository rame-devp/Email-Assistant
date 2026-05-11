import { useState } from 'react'

const ACCENT = '#df8bae'
const TEXT_DARK = '#4a0820'
const TEXT_MID = '#6d1030'

const cardStyle = {
  backgroundColor: 'rgba(223, 139, 174, 0.35)',
  backdropFilter: 'blur(14px)',
  WebkitBackdropFilter: 'blur(14px)',
  borderColor: ACCENT,
}

// ── Key point icons ──────────────────────────────────────────
const POINT_ICONS = {
  'Project Status':    '📊',
  'Budget Update':     '💰',
  'Risks':             '⚠️',
  'Decision Required': '✅',
  'Next Steps':        '➡️',
}

// ── Highlight numbers, dates, % in text ─────────────────────
function HighlightedText({ text }) {
  if (!text) return null
  const parts = text.split(/(\$[\d,]+(?:\.\d+)?|\d+%|\d{1,2}\/\d{1,2}\/\d{2,4}|\d{4}-\d{2}-\d{2})/g)
  return (
    <span>
      {parts.map((part, i) =>
        /(\$[\d,]+(?:\.\d+)?|\d+%|\d{1,2}\/\d{1,2}\/\d{2,4}|\d{4}-\d{2}-\d{2})/.test(part)
          ? <strong key={i} style={{ color: TEXT_DARK, fontWeight: 800 }}>{part}</strong>
          : <span key={i}>{part}</span>
      )}
    </span>
  )
}

export default function ExecutiveInsightCard({ data, onRegenerate, onUse, onAskFollowUp }) {
  const [draft, setDraft] = useState(data.draftResponse || '')
  const [editing, setEditing] = useState(false)
  const [followUp, setFollowUp] = useState('')
  const [showFollowUp, setShowFollowUp] = useState(false)
  const [copied, setCopied] = useState(false)

  function handleUse() {
    navigator.clipboard.writeText(draft)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    if (onUse) onUse(draft)
  }

  function handleToneAction(action) {
    const prompts = {
      formal:   `Rewrite this email to be more formal and professional:\n\n${draft}`,
      concise:  `Rewrite this email to be more concise, keeping only essential information:\n\n${draft}`,
      tone:     `Rewrite this email with a warmer, more collaborative tone:\n\n${draft}`,
    }
    if (onAskFollowUp) onAskFollowUp(prompts[action])
  }

  const summary = data.summary || {}
  const keyPoints = data.keyPoints || []
  const detectedIntent = data.detectedIntent || ''

  return (
    <div className="rounded-2xl border card-glow anim-fade-up overflow-hidden" style={cardStyle}>

      {/* Card header */}
      <div className="px-6 py-4 border-b flex items-center justify-between flex-wrap gap-2"
        style={{ borderColor: ACCENT, backgroundColor: 'rgba(74,8,32,0.08)' }}>
        <div className="flex items-center gap-3">
          <span className="text-xl">📋</span>
          <span className="text-base font-bold" style={{ color: TEXT_DARK }}>Executive Insight</span>
        </div>
        {detectedIntent && (
          <span className="px-3 py-1 rounded-full text-xs font-bold border"
            style={{ backgroundColor: 'rgba(74,8,32,0.15)', borderColor: ACCENT, color: TEXT_DARK }}>
            {detectedIntent}
          </span>
        )}
      </div>

      {/* Two-column body */}
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x"
        style={{ '--tw-divide-opacity': 1, borderColor: ACCENT }}>

        {/* ── LEFT: Email Summary ── */}
        <div className="p-6 flex flex-col gap-5">
          <h3 className="text-sm font-bold uppercase tracking-wider" style={{ color: TEXT_MID }}>
            Email Summary
          </h3>

          {/* Metadata */}
          <div className="flex flex-col gap-2 text-sm">
            {[
              { label: 'From',    value: summary.from },
              { label: 'To',      value: summary.to },
              { label: 'Date',    value: summary.date },
              { label: 'Subject', value: summary.subject },
            ].map(({ label, value }) => value ? (
              <div key={label} className="flex gap-2">
                <span className="font-bold shrink-0 w-16" style={{ color: TEXT_MID }}>{label}</span>
                <span className="font-semibold" style={{ color: TEXT_DARK }}>
                  <HighlightedText text={value} />
                </span>
              </div>
            ) : null)}
          </div>

          {/* Key Points */}
          {keyPoints.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: TEXT_MID }}>
                Key Points
              </p>
              <ul className="flex flex-col gap-2.5">
                {keyPoints.map((point, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="text-base shrink-0 mt-0.5">
                      {POINT_ICONS[point.label] || '•'}
                    </span>
                    <div className="min-w-0">
                      <span className="text-xs font-bold block" style={{ color: TEXT_MID }}>
                        {point.label}
                      </span>
                      <span className="text-sm font-semibold" style={{ color: TEXT_DARK }}>
                        <HighlightedText text={point.value} />
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* ── RIGHT: Draft Response ── */}
        <div className="p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider" style={{ color: TEXT_MID }}>
              Draft Response
            </h3>
            <button
              onClick={() => setEditing(e => !e)}
              className="text-xs font-bold px-3 py-1 rounded-lg border transition-colors duration-150"
              style={{ borderColor: ACCENT, color: TEXT_DARK, backgroundColor: editing ? 'rgba(74,8,32,0.15)' : 'transparent' }}
            >
              {editing ? 'Done' : 'Edit Draft'}
            </button>
          </div>

          {editing ? (
            <textarea
              value={draft}
              onChange={e => setDraft(e.target.value)}
              rows={10}
              className="w-full rounded-xl border p-3 text-sm font-medium resize-none focus:outline-none focus:ring-2"
              style={{ backgroundColor: 'rgba(255,255,255,0.25)', borderColor: ACCENT, color: TEXT_DARK }}
            />
          ) : (
            <div className="rounded-xl p-4 text-sm font-medium leading-relaxed whitespace-pre-wrap flex-1"
              style={{ backgroundColor: 'rgba(74,8,32,0.08)', color: TEXT_DARK }}>
              {draft}
            </div>
          )}
        </div>
      </div>

      {/* ── Action buttons ── */}
      <div className="px-6 py-4 border-t flex flex-wrap gap-2"
        style={{ borderColor: ACCENT, backgroundColor: 'rgba(74,8,32,0.05)' }}>

        <button onClick={handleUse}
          className="send-btn px-4 py-2 rounded-xl text-sm font-bold"
          style={{ backgroundColor: TEXT_DARK, color: '#f4b8d0' }}
          onMouseEnter={e => { e.currentTarget.style.backgroundColor = ACCENT; e.currentTarget.style.color = TEXT_DARK }}
          onMouseLeave={e => { e.currentTarget.style.backgroundColor = TEXT_DARK; e.currentTarget.style.color = '#f4b8d0' }}>
          {copied ? '✓ Copied!' : 'Use This Response'}
        </button>

        <button onClick={onRegenerate}
          className="px-4 py-2 rounded-xl text-sm font-bold border transition-all duration-150"
          style={{ borderColor: ACCENT, color: TEXT_DARK, backgroundColor: 'transparent' }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(74,8,32,0.1)'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
          Regenerate
        </button>

        <button onClick={() => handleToneAction('formal')}
          className="px-4 py-2 rounded-xl text-sm font-bold border transition-all duration-150"
          style={{ borderColor: ACCENT, color: TEXT_DARK, backgroundColor: 'transparent' }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(74,8,32,0.1)'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
          More Formal
        </button>

        <button onClick={() => handleToneAction('concise')}
          className="px-4 py-2 rounded-xl text-sm font-bold border transition-all duration-150"
          style={{ borderColor: ACCENT, color: TEXT_DARK, backgroundColor: 'transparent' }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(74,8,32,0.1)'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
          More Concise
        </button>

        <button onClick={() => handleToneAction('tone')}
          className="px-4 py-2 rounded-xl text-sm font-bold border transition-all duration-150"
          style={{ borderColor: ACCENT, color: TEXT_DARK, backgroundColor: 'transparent' }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(74,8,32,0.1)'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
          Change Tone
        </button>

        <button onClick={() => setShowFollowUp(f => !f)}
          className="px-4 py-2 rounded-xl text-sm font-bold border transition-all duration-150 ml-auto"
          style={{ borderColor: ACCENT, color: TEXT_DARK, backgroundColor: showFollowUp ? 'rgba(74,8,32,0.1)' : 'transparent' }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(74,8,32,0.1)'}
          onMouseLeave={e => { if (!showFollowUp) e.currentTarget.style.backgroundColor = 'transparent' }}>
          Ask a Follow-up
        </button>
      </div>

      {/* Follow-up input */}
      {showFollowUp && (
        <div className="px-6 pb-5 flex gap-2 anim-fade-up">
          <input
            type="text"
            value={followUp}
            onChange={e => setFollowUp(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && followUp.trim()) { onAskFollowUp?.(followUp); setFollowUp('') } }}
            placeholder="e.g. What should I prioritize first?"
            className="flex-1 px-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2"
            style={{ backgroundColor: 'rgba(255,255,255,0.25)', borderColor: ACCENT, color: TEXT_DARK }}
          />
          <button
            onClick={() => { if (followUp.trim()) { onAskFollowUp?.(followUp); setFollowUp('') } }}
            className="send-btn px-5 py-2.5 rounded-xl text-sm font-bold"
            style={{ backgroundColor: TEXT_DARK, color: '#f4b8d0' }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = ACCENT; e.currentTarget.style.color = TEXT_DARK }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = TEXT_DARK; e.currentTarget.style.color = '#f4b8d0' }}>
            Ask
          </button>
        </div>
      )}
    </div>
  )
}
