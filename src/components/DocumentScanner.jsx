import { useState, useRef, useCallback } from 'react'
import { sendMessage } from '../services/api'
import { useAppContext } from '../context/AppContext'
import ExecutiveInsightCard from './ExecutiveInsightCard'

const MAX_FILE_MB = 10
const ACCENT = '#df8bae'
const TEXT_DARK = '#4a0820'
const TEXT_MID = '#6d1030'

const cardStyle = {
  backgroundColor: 'rgba(223, 139, 174, 0.35)',
  backdropFilter: 'blur(14px)',
  WebkitBackdropFilter: 'blur(14px)',
  borderColor: ACCENT,
}

function Skeleton({ className = '' }) {
  return <div className={`rounded-lg animate-pulse ${className}`} style={{ backgroundColor: 'rgba(223,139,174,0.3)' }} />
}

function UploadIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
    </svg>
  )
}
function ChevronIcon({ open }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  )
}
function CopyIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
    </svg>
  )
}
function LockIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  )
}

// ── Mock OCR extraction ──────────────────────────────────────
async function mockExtractText(file) {
  await new Promise(r => setTimeout(r, 1800))
  return `[Extracted content from "${file.name}"]\n\nDear Executive Team,\n\nThis is to update you on the Q4 project status. The budget utilization stands at $142,000 of the approved $180,000 (79%). The deadline for Phase 2 delivery is December 15, 2024.\n\nKey risks include a 2-week delay in vendor delivery and pending approval from the finance committee. A decision is required by November 30, 2024 to proceed with the additional $38,000 budget allocation.\n\nNext steps: Schedule review meeting by November 25, confirm vendor timeline, and submit budget amendment form.\n\nRegards,\nProject Manager`
}

// ── AI analysis returning executive card schema ──────────────
async function runAIAnalysis(extractedText, userName, file) {
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  const prompt = `You are an executive assistant AI. Analyze this document and return ONLY a valid JSON object with this exact structure:
{
  "summary": {
    "from": "sender name and email if available",
    "to": "recipient name",
    "date": "document date or today if not found",
    "subject": "document subject or title"
  },
  "keyPoints": [
    { "label": "Project Status", "value": "one line status with numbers/dates" },
    { "label": "Budget Update", "value": "financial figures and percentages" },
    { "label": "Risks", "value": "key risks identified" },
    { "label": "Decision Required", "value": "what decision is needed and by when" },
    { "label": "Next Steps", "value": "immediate actions required" }
  ],
  "detectedIntent": "2-5 word intent label e.g. Status Update & Budget Approval",
  "docType": "document type e.g. Internal Memo, Invoice, Contract",
  "draftResponse": "Professional executive reply email. Start with greeting, acknowledge, respond to key points, close professionally. Keep it concise and confident."
}

Document content:
${extractedText}

Today's date: ${today}
Recipient name: ${userName}

Return ONLY the JSON, no other text.`

  try {
    const raw = await sendMessage({ message: prompt, type: 'general', user: userName })
    // Try to extract JSON from response
    const match = raw.match(/\{[\s\S]*\}/)
    if (match) return JSON.parse(match[0])
    return JSON.parse(raw)
  } catch {
    // Fallback mock data
    return {
      summary: {
        from: 'Project Manager <pm@company.com>',
        to: userName,
        date: today,
        subject: `Document Review: ${file.name}`,
      },
      keyPoints: [
        { label: 'Project Status', value: 'Phase 2 in progress — 79% budget utilized ($142K of $180K)' },
        { label: 'Budget Update', value: '$38,000 additional allocation pending approval' },
        { label: 'Risks', value: '2-week vendor delay; finance committee approval outstanding' },
        { label: 'Decision Required', value: 'Budget amendment approval needed by Nov 30, 2024' },
        { label: 'Next Steps', value: 'Review meeting by Nov 25; confirm vendor timeline' },
      ],
      detectedIntent: 'Status Update & Budget Approval Request',
      docType: 'Business Document',
      draftResponse: `Dear Team,\n\nThank you for the Q4 project update. I have reviewed the current status and noted the budget utilization at 79% ($142,000 of $180,000).\n\nRegarding the additional $38,000 allocation request — I will review the budget amendment form and provide approval by November 28, 2024, ahead of the stated deadline.\n\nPlease proceed with scheduling the review meeting by November 25 and confirm the vendor timeline as outlined.\n\nBest regards,\n${userName}`,
    }
  }
}

// ── Main component ───────────────────────────────────────────
export default function DocumentScanner({ user }) {
  const { state } = useAppContext()
  const userName = user?.name || state.user?.name || 'Executive'
  const fileInputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [phase, setPhase] = useState('idle')
  const [extractedText, setExtractedText] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [textOpen, setTextOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [askResponse, setAskResponse] = useState('')
  const [askLoading, setAskLoading] = useState(false)
  const [error, setError] = useState('')
  const [docHistory, setDocHistory] = useState([])

  const processFile = useCallback(async (f) => {
    if (!f) return
    const mb = f.size / 1024 / 1024
    if (mb > MAX_FILE_MB) { setError(`File too large. Maximum size is ${MAX_FILE_MB}MB.`); return }
    const allowed = ['image/jpeg', 'image/png', 'application/pdf']
    if (!allowed.includes(f.type)) { setError('Unsupported file type. Please upload JPG, PNG, or PDF.'); return }

    setError('')
    setFile(f)
    setAnalysis(null)
    setExtractedText('')
    setAskResponse('')
    setPreview(f.type.startsWith('image/') ? URL.createObjectURL(f) : null)

    setPhase('extracting')
    const text = await mockExtractText(f)
    setExtractedText(text)

    setPhase('analyzing')
    const result = await runAIAnalysis(text, userName, f)
    setAnalysis(result)
    setPhase('done')

    setDocHistory(prev => [{
      id: crypto.randomUUID(),
      name: f.name,
      docType: result.docType,
      timestamp: Date.now(),
    }, ...prev])
  }, [userName])

  function handleDrop(e) {
    e.preventDefault(); setDragOver(false)
    const f = e.dataTransfer.files[0]; if (f) processFile(f)
  }
  function handleFileChange(e) { const f = e.target.files[0]; if (f) processFile(f) }
  function handleReset() {
    setFile(null); setPreview(null); setPhase('idle')
    setExtractedText(''); setAnalysis(null); setAskResponse(''); setError('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }
  function handleCopy() {
    navigator.clipboard.writeText(extractedText); setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  function handleDownload() {
    const blob = new Blob([extractedText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url
    a.download = `${file?.name || 'document'}-extracted.txt`; a.click()
    URL.revokeObjectURL(url)
  }

  async function handleFollowUp(question) {
    if (!question?.trim()) return
    setAskLoading(true)
    try {
      const raw = await sendMessage({ message: `Based on this document:\n\n${extractedText}\n\nQuestion: ${question}`, type: 'general', user: userName })
      setAskResponse(raw)
    } catch { setAskResponse('Unable to process. Please try again.') }
    finally { setAskLoading(false) }
  }

  async function handleRegenerate() {
    if (!extractedText) return
    setPhase('analyzing')
    const result = await runAIAnalysis(extractedText, userName, file)
    setAnalysis(result)
    setPhase('done')
  }

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="max-w-5xl mx-auto flex flex-col gap-6">

        {/* Header */}
        <div className="anim-fade-down flex items-start justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-bold" style={{ color: '#f4b8d0' }}>Document Insights</h2>
            <p className="text-base font-semibold mt-1" style={{ color: '#df8bae' }}>
              Upload a document to extract key information and generate an executive brief
            </p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold"
            style={{ borderColor: ACCENT, color: TEXT_MID, backgroundColor: 'rgba(223,139,174,0.15)' }}>
            <LockIcon /> Processed Securely
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-xl border px-4 py-3 text-sm font-semibold anim-fade-up"
            style={{ backgroundColor: 'rgba(180,30,60,0.3)', borderColor: '#f87171', color: '#fca5a5' }}>
            {error} <button className="ml-3 underline" onClick={() => setError('')}>Dismiss</button>
          </div>
        )}

        {/* Upload zone */}
        {phase === 'idle' && (
          <div
            className="rounded-2xl border-2 border-dashed p-10 flex flex-col items-center gap-4 cursor-pointer transition-all duration-200 anim-fade-up card-glow"
            style={{ ...cardStyle, borderColor: dragOver ? TEXT_DARK : ACCENT, backgroundColor: dragOver ? 'rgba(223,139,174,0.5)' : 'rgba(223,139,174,0.25)' }}
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div style={{ color: TEXT_MID }}><UploadIcon /></div>
            <div className="text-center">
              <p className="text-lg font-bold" style={{ color: TEXT_DARK }}>Scan Document</p>
              <p className="text-sm font-medium mt-1" style={{ color: TEXT_MID }}>
                Drag & drop or click — JPG, PNG, PDF up to {MAX_FILE_MB}MB
              </p>
            </div>
            <button className="px-6 py-2.5 rounded-xl font-bold text-sm send-btn"
              style={{ backgroundColor: TEXT_DARK, color: '#f4b8d0' }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = ACCENT}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = TEXT_DARK}
              onClick={e => { e.stopPropagation(); fileInputRef.current?.click() }}>
              Upload Document
            </button>
            <input ref={fileInputRef} type="file" accept=".jpg,.jpeg,.png,.pdf" className="hidden" onChange={handleFileChange} />
          </div>
        )}

        {/* File info + progress */}
        {file && phase !== 'idle' && (
          <div className="rounded-2xl border p-5 card-glow anim-fade-up" style={cardStyle}>
            <div className="flex items-start gap-4">
              {preview
                ? <img src={preview} alt="Preview" className="w-16 h-16 object-cover rounded-lg border shrink-0" style={{ borderColor: ACCENT }} />
                : <div className="w-16 h-16 rounded-lg border flex items-center justify-center shrink-0 text-2xl"
                    style={{ borderColor: ACCENT, backgroundColor: 'rgba(223,139,174,0.2)' }}>📄</div>
              }
              <div className="flex-1 min-w-0">
                <p className="font-bold text-base truncate" style={{ color: TEXT_DARK }}>{file.name}</p>
                <p className="text-sm mt-0.5" style={{ color: TEXT_MID }}>
                  {(file.size / 1024).toFixed(0)} KB · {file.type.includes('pdf') ? 'PDF' : 'Image'}
                </p>
                <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full text-xs font-semibold"
                  style={{ backgroundColor: 'rgba(74,8,32,0.15)', color: TEXT_MID }}>
                  <LockIcon /> Confidential
                </span>
              </div>
              {phase === 'done' && (
                <button onClick={handleReset} className="text-xs font-bold px-3 py-1.5 rounded-lg"
                  style={{ backgroundColor: 'rgba(74,8,32,0.2)', color: TEXT_DARK }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = ACCENT}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(74,8,32,0.2)'}>
                  New Document
                </button>
              )}
            </div>
            {(phase === 'extracting' || phase === 'analyzing') && (
              <div className="mt-4 flex items-center gap-3">
                <div className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin shrink-0"
                  style={{ borderColor: ACCENT, borderTopColor: 'transparent' }} />
                <p className="text-sm font-semibold" style={{ color: TEXT_MID }}>
                  {phase === 'extracting' ? 'Extracting text from document...' : 'Generating executive brief...'}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Skeleton while analyzing */}
        {phase === 'analyzing' && (
          <div className="flex flex-col gap-4 anim-fade-up">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-12 w-1/2" />
          </div>
        )}

        {/* Executive Insight Card */}
        {phase === 'done' && analysis && (
          <>
            <ExecutiveInsightCard
              data={analysis}
              onRegenerate={handleRegenerate}
              onUse={(draft) => { /* draft copied to clipboard inside card */ }}
              onAskFollowUp={handleFollowUp}
            />

            {/* Follow-up response */}
            {askLoading && (
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl anim-fade-up" style={cardStyle}>
                <div className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin"
                  style={{ borderColor: ACCENT, borderTopColor: 'transparent' }} />
                <span className="text-sm font-semibold" style={{ color: TEXT_MID }}>Processing your question...</span>
              </div>
            )}
            {askResponse && !askLoading && (
              <div className="rounded-2xl border p-5 card-glow anim-fade-up" style={cardStyle}>
                <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: TEXT_MID }}>AI Response</p>
                <p className="text-sm font-medium leading-relaxed" style={{ color: TEXT_DARK }}>{askResponse}</p>
              </div>
            )}

            {/* Extracted text — collapsible */}
            <div className="rounded-2xl border card-glow anim-fade-up" style={cardStyle}>
              <button className="w-full flex items-center justify-between px-6 py-4" onClick={() => setTextOpen(o => !o)}>
                <span className="text-sm font-bold uppercase tracking-wider" style={{ color: TEXT_MID }}>Extracted Text</span>
                <div className="flex items-center gap-2">
                  <button onClick={e => { e.stopPropagation(); handleCopy() }}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold"
                    style={{ backgroundColor: 'rgba(74,8,32,0.15)', color: TEXT_DARK }}>
                    <CopyIcon /> {copied ? 'Copied!' : 'Copy'}
                  </button>
                  <button onClick={e => { e.stopPropagation(); handleDownload() }}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold"
                    style={{ backgroundColor: 'rgba(74,8,32,0.15)', color: TEXT_DARK }}>
                    Download
                  </button>
                  <span style={{ color: TEXT_MID }}><ChevronIcon open={textOpen} /></span>
                </div>
              </button>
              {textOpen && (
                <div className="px-6 pb-5">
                  <pre className="text-sm leading-relaxed whitespace-pre-wrap font-mono rounded-lg p-4"
                    style={{ backgroundColor: 'rgba(74,8,32,0.1)', color: TEXT_DARK }}>
                    {extractedText}
                  </pre>
                </div>
              )}
            </div>
          </>
        )}

        {/* Document history */}
        {docHistory.length > 0 && (
          <div className="rounded-2xl border p-5 card-glow anim-fade-up" style={cardStyle}>
            <h3 className="text-sm font-bold uppercase tracking-wider mb-3" style={{ color: TEXT_MID }}>Recent Documents</h3>
            <ul className="flex flex-col gap-2">
              {docHistory.map(entry => (
                <li key={entry.id} className="flex items-center gap-3 p-3 rounded-xl"
                  style={{ backgroundColor: 'rgba(74,8,32,0.08)' }}>
                  <span className="text-lg shrink-0">📄</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold truncate" style={{ color: TEXT_DARK }}>{entry.name}</p>
                    <p className="text-xs mt-0.5" style={{ color: TEXT_MID }}>
                      {entry.docType} · {new Date(entry.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

      </div>
    </main>
  )
}
