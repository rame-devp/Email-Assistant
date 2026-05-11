import { useState } from 'react'
import { setItem } from '../utils/storage'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const TEXT_DARK = '#4a0820'
const TEXT_MID = '#6d1030'
const ACCENT = '#df8bae'

function LoginPage({ onLogin }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState({})

  function validate() {
    const newErrors = {}
    if (!name.trim()) newErrors.name = 'Name is required.'
    if (!email.trim()) newErrors.email = 'Email is required.'
    else if (!EMAIL_REGEX.test(email.trim())) newErrors.email = 'Please enter a valid email address.'
    return newErrors
  }

  function handleSubmit(e) {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return }
    const user = { name: name.trim(), email: email.trim() }
    setItem('icst_user', user)
    onLogin(user)
  }

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center px-4 bg-glow"
      style={{}}
    >
      <div
        className="w-full max-w-md rounded-2xl shadow-2xl p-8 border card-glow anim-fade-scale anim-border-shimmer"
        style={{ backgroundColor: 'rgba(223, 139, 174, 0.45)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', borderColor: ACCENT }}
      >
        {/* Header */}
        <div className="text-center mb-8 anim-fade-down">
          <div className="flex justify-center mb-4">
            <img src="/logo.png" alt="ICST Logo" className="h-40 w-40 object-contain drop-shadow-lg anim-logo-breathe" />
          </div>
          <h1 className="text-2xl font-bold" style={{ color: TEXT_DARK }}>Welcome</h1>
          <p className="text-sm mt-1" style={{ color: TEXT_MID }}>Sign in to ICST Smart Email Assistant</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-5 anim-fade-up delay-200">
          <div>
            <label htmlFor="name" className="block text-sm font-bold mb-1" style={{ color: TEXT_DARK }}>Full Name</label>
            <input
              id="name" type="text" value={name}
              onChange={(e) => { setName(e.target.value); if (errors.name) setErrors(p => ({ ...p, name: undefined })) }}
              placeholder="Your name"
              className={`w-full px-4 py-2.5 rounded-lg placeholder-pink-300/60 border transition-all duration-200 focus:outline-none focus:ring-2 focus:scale-[1.01] ${errors.name ? 'border-red-500 focus:ring-red-400' : 'focus:ring-pink-400'}`}
              style={{ backgroundColor: 'rgba(255,255,255,0.3)', borderColor: errors.name ? undefined : ACCENT, color: TEXT_DARK }}
              aria-describedby={errors.name ? 'name-error' : undefined}
            />
            {errors.name && <p id="name-error" className="mt-1 text-sm anim-fade-up" style={{ color: TEXT_DARK }}>{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-bold mb-1" style={{ color: TEXT_DARK }}>Email Address</label>
            <input
              id="email" type="email" value={email}
              onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors(p => ({ ...p, email: undefined })) }}
              placeholder="you@example.com"
              className={`w-full px-4 py-2.5 rounded-lg placeholder-pink-300/60 border transition-all duration-200 focus:outline-none focus:ring-2 focus:scale-[1.01] ${errors.email ? 'border-red-500 focus:ring-red-400' : 'focus:ring-pink-400'}`}
              style={{ backgroundColor: 'rgba(255,255,255,0.3)', borderColor: errors.email ? undefined : ACCENT, color: TEXT_DARK }}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            {errors.email && <p id="email-error" className="mt-1 text-sm anim-fade-up" style={{ color: TEXT_DARK }}>{errors.email}</p>}
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 font-bold rounded-lg send-btn focus:outline-none focus:ring-2 mt-2"
            style={{ backgroundColor: '#4a0820', color: '#f4b8d0' }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = ACCENT; e.currentTarget.style.color = TEXT_DARK }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#4a0820'; e.currentTarget.style.color = '#f4b8d0' }}
          >
            Get Started
          </button>
        </form>
      </div>
    </div>
  )
}

export default LoginPage
