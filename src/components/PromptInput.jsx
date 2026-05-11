export default function PromptInput({ onSubmit, disabled, value, onChange }) {
  function handleSubmit() { onSubmit(value) }

  function handleKeyDown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div
      className="rounded-xl border p-4 flex flex-col gap-3 card-glow"
      style={{ backgroundColor: 'rgba(223, 139, 174, 0.35)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', borderColor: '#df8bae' }}
    >
      <textarea
        className="w-full bg-transparent resize-none outline-none text-base font-medium leading-relaxed disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ color: '#4a0820' }}
        rows={4}
        placeholder="Describe what you need help with..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        aria-label="Message input"
      />
      <div className="flex items-center justify-end gap-3">
        <button
          onClick={handleSubmit}
          disabled={disabled}
          className="send-btn px-5 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed text-sm font-bold"
          style={{ backgroundColor: '#4a0820', color: '#f4b8d0' }}
          onMouseEnter={e => { if (!disabled) e.currentTarget.style.backgroundColor = '#df8bae' }}
          onMouseLeave={e => { if (!disabled) e.currentTarget.style.backgroundColor = '#4a0820' }}
        >
          Send
        </button>
      </div>
    </div>
  )
}
