import { useState, useEffect } from 'react'
import { useAppContext } from '../context/AppContext'
import QuickActions from './QuickActions'
import PromptInput from './PromptInput'
import ResponseRenderer from './ResponseRenderer'
import ErrorBanner from './ErrorBanner'
import { sendMessage } from '../services/api'
import { parseResponse } from '../utils/parseResponse'
import { setItem } from '../utils/storage'

export default function WorkspaceArea({ user, onLogout, initialEntry }) {
  const { state, dispatch } = useAppContext()
  const [prompt, setPrompt] = useState('')
  const [response, setResponse] = useState(null)
  const [error, setError] = useState(null)
  const [inputError, setInputError] = useState(null)

  useEffect(() => {
    if (initialEntry) {
      setPrompt(initialEntry.prompt)
      setResponse(initialEntry.fullResponse)
      setError(null)
      setInputError(null)
    }
  }, [initialEntry])

  const userName = user?.name || state.user?.name || 'there'
  const isProcessing = state.assistantStatus === 'processing'
  const isWelcomeState = !response

  function handleQuickActionSelect(predefinedPrompt) {
    setPrompt(predefinedPrompt)
    setInputError(null)
  }

  function handleClear() {
    setResponse(null)
    setPrompt('')
    setError(null)
  }

  function handleSave() {
    if (!response) return
    const emailData = response.kind === 'email' ? response.data : null
    const preview = emailData ? String(emailData.body).slice(0, 120) : ''
    const entry = {
      id: crypto.randomUUID(),
      prompt,
      responseType: 'Email Draft',
      timestamp: Date.now(),
      preview,
      fullResponse: response,
    }
    dispatch({ type: 'ADD_HISTORY', payload: entry })
    setItem('icst_history', [entry, ...state.history])
  }

  function handleRegenerate() {
    if (prompt.trim()) handleSubmit(prompt)
  }

  async function handleSubmit(text) {
    const trimmed = text.trim()
    if (!trimmed) { setInputError('Please enter a message before sending.'); return }
    setInputError(null)
    setError(null)
    dispatch({ type: 'SET_ASSISTANT_STATUS', payload: 'processing' })
    try {
      const raw = await sendMessage({ message: trimmed, type: 'general', user: userName })
      const parsed = parseResponse(raw)
      setResponse(parsed)
      const responseTypeMap = { email: 'email', summary: 'summary', text: 'text', keyvalue: 'keyvalue' }
      const previewText =
        parsed.kind === 'text' ? parsed.data :
        parsed.kind === 'email' ? parsed.data.body :
        parsed.kind === 'summary' ? parsed.data.title :
        JSON.stringify(parsed.data)
      const entry = {
        id: crypto.randomUUID(),
        prompt: trimmed,
        responseType: responseTypeMap[parsed.kind] || 'text',
        timestamp: Date.now(),
        preview: String(previewText).slice(0, 120),
        fullResponse: parsed,
      }
      dispatch({ type: 'ADD_HISTORY', payload: entry })
      setItem('icst_history', [entry, ...state.history])
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.')
    } finally {
      dispatch({ type: 'SET_ASSISTANT_STATUS', payload: 'ready' })
    }
  }

  return (
    <main className="flex-1 overflow-y-auto p-3 sm:p-6">
      <div className="max-w-3xl mx-auto flex flex-col gap-6">

        {isWelcomeState && (
          <div
            className="rounded-2xl p-8 border card-glow anim-fade-up anim-border-shimmer"
            style={{ backgroundColor: 'rgba(223, 139, 174, 0.35)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', borderColor: '#df8bae' }}
          >
            <h2 className="text-2xl font-bold mb-1 anim-fade-down" style={{ color: '#4a0820' }}>
              Hello, {userName} {'👋'}
            </h2>
            <p className="mb-6 text-base font-semibold leading-relaxed anim-fade-up delay-100" style={{ color: '#6d1030' }}>
              I can help you draft professional emails, summarize content,
              rewrite messages, and compose announcements. Choose a quick
              action below or type your own request.
            </p>
            <QuickActions onSelect={handleQuickActionSelect} />
          </div>
        )}

        <ResponseRenderer
          response={response}
          status={state.assistantStatus}
          onClear={handleClear}
          onSave={handleSave}
          onRegenerate={handleRegenerate}
        />

        {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

        <div className="flex flex-col gap-1 anim-fade-up delay-200">
          <PromptInput
            value={prompt}
            onChange={(val) => { setPrompt(val); setInputError(null) }}
            onSubmit={handleSubmit}
            disabled={isProcessing}
          />
          {inputError && <p className="text-xs px-1" style={{ color: '#4a0820' }}>{inputError}</p>}
        </div>

      </div>
    </main>
  )
}
