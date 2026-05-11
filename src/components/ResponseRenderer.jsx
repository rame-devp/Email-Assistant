import AssistantResponseCard from './AssistantResponseCard'
import EmailPreviewCard from './EmailPreviewCard'
import SummaryCard from './SummaryCard'
import MessageCard from './MessageCard'
import LoadingIndicator from './LoadingIndicator'

/**
 * KeyValueCard â€” inline renderer for generic JSON objects.
 */
function KeyValueCard({ data }) {
  return (
    <div className="rounded-xl border border-white/20 shadow-md overflow-hidden" style={{ backgroundColor: 'rgba(127, 9, 55, 0.75)' }}>
      <div className="px-5 py-3 border-b border-white/20" style={{ backgroundColor: 'rgba(127, 9, 55, 0.55)' }}>
        <span className="text-xs font-bold uppercase tracking-wide text-red-200">
          Response
        </span>
      </div>
      <div className="p-5 flex flex-col gap-2">
        {Object.entries(data).map(([key, value]) => (
          <div key={key} className="flex gap-2 text-sm">
            <span className="font-bold text-red-300 shrink-0 capitalize">{key}:</span>
            <span className="text-red-100 whitespace-pre-wrap">
              {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * ResponseRenderer
 * Routes a ParsedResponse to the correct card component.
 * Props:
 *   response: ParsedResponse | null
 *   status: 'ready' | 'processing'
 *   onClear: () => void
 *   onSave: () => void
 *   onRegenerate: () => void
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 5.5
 */
export default function ResponseRenderer({ response, status, onClear, onSave, onRegenerate }) {
  if (status === 'processing') {
    return <LoadingIndicator />
  }

  if (!response) {
    return null
  }

  switch (response.kind) {
    case 'email':
      return (
        <EmailPreviewCard
          email={response.data}
          onClear={onClear}
          onSave={onSave}
          onRegenerate={onRegenerate}
        />
      )

    case 'summary':
      return <SummaryCard summary={response.data} />

    case 'keyvalue':
      return <KeyValueCard data={response.data} />

    case 'text':
    default:
      return <AssistantResponseCard content={response.data} />
  }
}
