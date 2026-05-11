import { useState } from 'react'
import { useAppContext } from './context/AppContext'
import { getItem, removeItem } from './utils/storage'
import SplashScreen from './components/SplashScreen'
import LoginPage from './components/LoginPage'
import Dashboard from './components/Dashboard'
import './index.css'

function getInitialView() {
  const savedUser = getItem('icst_user')
  if (savedUser && savedUser.name && savedUser.email) {
    return 'dashboard'
  }
  return 'splash'
}

function App() {
  const { state, dispatch } = useAppContext()
  const [view, setView] = useState(getInitialView)

  function handleSplashComplete() {
    setView('login')
  }

  function handleLogin(user) {
    dispatch({ type: 'SET_USER', payload: user })
    setView('dashboard')
  }

  function handleLogout() {
    dispatch({ type: 'LOGOUT' })
    removeItem('icst_user')
    removeItem('icst_history')
    setView('login')
  }

  if (view === 'splash') {
    return <SplashScreen onComplete={handleSplashComplete} />
  }

  if (view === 'login') {
    return <LoginPage onLogin={handleLogin} />
  }

  // dashboard
  const user = state.user || getItem('icst_user')
  return <Dashboard user={user} onLogout={handleLogout} />
}

export default App
