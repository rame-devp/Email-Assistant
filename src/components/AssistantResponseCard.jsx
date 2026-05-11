/**
 * AssistantResponseCard
 * Renders plain text content preserving line breaks and paragraph spacing.
 * Props: content: string
 * Requirements: 6.1
 */
export default function AssistantResponseCard({ content }) {
  return (
    <div className="rounded-xl border border-white/20 shadow-md p-5" style={{ backgroundColor: 'rgba(127, 9, 55, 0.75)' }}>
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/20">
        <span className="text-xs font-bold uppercase tracking-wide text-red-200">
          Assistant Response
        </span>
      </div>
      <p className="text-red-100 text-sm leading-relaxed whitespace-pre-wrap">
        {content}
      </p>
    </div>
  )
}
