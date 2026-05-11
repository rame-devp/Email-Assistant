export default function ErrorBanner({ message, onDismiss }) {
  if (!message) return null
  return (
    <div
      role="alert"
      className="rounded-lg bg-red-900/40 border border-red-700 text-red-300 text-sm px-4 py-3 flex items-start justify-between gap-3"
    >
      <span>{message}</span>
      <button
        onClick={onDismiss}
        className="text-red-400 hover:text-red-200 shrink-0 font-bold leading-none"
        aria-label="Dismiss error"
      >
        &times;
      </button>
    </div>
  )
}
