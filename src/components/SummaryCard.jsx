export default function SummaryCard({ summary }) {
  return (
    <div className="rounded-xl border border-white/20 shadow-md overflow-hidden" style={{ backgroundColor: 'rgba(127, 9, 55, 0.75)' }}>
      <div className="px-5 py-3 border-b border-white/20" style={{ backgroundColor: 'rgba(127, 9, 55, 0.55)' }}>
        <span className="text-xs font-bold uppercase tracking-wide text-red-200">Summary</span>
      </div>
      <div className="p-5">
        <h3 className="text-[#f4b8d0] font-semibold text-base mb-4">{summary.title}</h3>
        <ul className="flex flex-col gap-2">
          {summary.points.map((point, index) => (
            <li key={index} className="flex items-start gap-2 text-red-100 text-sm leading-relaxed">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-300 shrink-0" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
