import { useState } from 'react'

export default function EmailPreviewCard({ email, onCopy, onClear, onSave, onRegenerate }) {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    const formatted = [
      `Subject: ${email.subject}`, '',
      email.greeting, '',
      email.body, '',
      email.closing,
    ].join('\n')
    navigator.clipboard.writeText(formatted).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      if (onCopy) onCopy()
    })
  }

  return (
    <div className="rounded-xl border border-white/20 shadow-md overflow-hidden" style={{ backgroundColor: 'rgba(127, 9, 55, 0.75)' }}>
      <div className="px-5 py-3 border-b border-white/20" style={{ backgroundColor: 'rgba(127, 9, 55, 0.55)' }}>
        <span className="text-xs font-bold uppercase tracking-wide text-red-200">Email Draft</span>
      </div>

      <div className="p-5 flex flex-col gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wide text-red-300">Subject</span>
          <p className="mt-1 font-medium text-sm" style={{ color: '#f4b8d0' }}>{email.subject}</p>
        </div>
        <hr className="border-white/20" />
        <div>
          <span className="text-xs font-bold uppercase tracking-wide text-red-300">Greeting</span>
          <p className="mt-1 text-red-100 text-sm">{email.greeting}</p>
        </div>
        <div>
          <span className="text-xs font-bold uppercase tracking-wide text-red-300">Body</span>
          <p className="mt-1 text-red-100 text-sm leading-relaxed whitespace-pre-wrap">{email.body}</p>
        </div>
        <div>
          <span className="text-xs font-bold uppercase tracking-wide text-red-300">Closing</span>
          <p className="mt-1 text-red-100 text-sm">{email.closing}</p>
        </div>
      </div>

      <div className="border-t border-white/20 px-5 py-3 flex flex-wrap gap-2" style={{ backgroundColor: 'rgba(127, 9, 55, 0.55)' }}>
        <button onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-semibold transition-colors duration-200"
          style={{ color: '#f4b8d0' }}>
          {copied ? '✓ Copied!' : '📋 Copy'}
        </button>
        <button onClick={onSave}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-red-100 text-xs font-semibold transition-colors duration-200">
          💾 Save Draft
        </button>
        <button onClick={onRegenerate}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-red-100 text-xs font-semibold transition-colors duration-200">
          🔄 Regenerate
        </button>
        <button onClick={onClear}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-red-300 text-xs font-medium transition-colors duration-200 ml-auto">
          ✕ Clear
        </button>
      </div>
    </div>
  )
}
