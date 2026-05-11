import { useEffect } from 'react'

function SplashScreen({ onComplete }) {
  useEffect(() => {
    const timer = setTimeout(() => { onComplete() }, 2500)
    return () => clearTimeout(timer)
  }, [onComplete])

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center bg-glow"
      style={{ position: 'relative', overflow: 'hidden' }}
    >
      <div className="flex flex-col items-center gap-8 z-10">
        {/* Logo */}
        <img
          src="/logo.png"
          alt="ICST Logo"
          className="w-36 h-36 object-contain drop-shadow-2xl anim-float anim-logo-breathe"
        />

        {/* App name */}
        <div className="text-center anim-fade-up delay-150">
          <h1 className="text-4xl font-bold tracking-tight" style={{ color: '#4a0820' }}>
            ICST Smart Email Assistant
          </h1>
          <p className="mt-2 text-lg font-semibold anim-fade-up delay-250" style={{ color: '#6d1030' }}>
            AI-powered academic &amp; professional communication
          </p>
        </div>

        {/* Loading animation — 3 bouncing dots */}
        <div className="flex items-center gap-3 anim-fade-up delay-400">
          <span className="dot-bounce" style={{ animationDelay: '0s' }} />
          <span className="dot-bounce" style={{ animationDelay: '0.18s' }} />
          <span className="dot-bounce" style={{ animationDelay: '0.36s' }} />
          <span className="text-base font-bold ml-2" style={{ color: '#4a0820' }}>Loading...</span>
        </div>

        {/* Progress bar */}
        <div className="w-64 h-1.5 rounded-full overflow-hidden anim-fade-up delay-500"
          style={{ backgroundColor: 'rgba(74,8,32,0.15)' }}>
          <div className="h-full rounded-full progress-bar" style={{ backgroundColor: '#4a0820' }} />
        </div>
      </div>
    </div>
  )
}

export default SplashScreen
