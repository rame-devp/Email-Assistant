export default function MessageCard({ content }) {
  return (
    <div className="rounded-xl border border-white/20 shadow-md overflow-hidden" style={{ backgroundColor: 'rgba(127, 9, 55, 0.75)' }}>
      <div className="px-5 py-3 border-b border-white/20" style={{ backgroundColor: 'rgba(127, 9, 55, 0.55)' }}>
        <span className="text-xs font-bold uppercase tracking-wide text-red-200">Message</span>
      </div>
      <div className="p-5">
        <p className="text-red-100 text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
      </div>
    </div>
  )
}
