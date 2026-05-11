import { createContext, useContext, useReducer, useEffect } from 'react'
import { getItem, setItem } from '../utils/storage'

// AppState shape:
// {
//   user: { name: string, email: string } | null,
//   theme: 'light' | 'dark',
//   notificationsEnabled: boolean,
//   history: HistoryEntry[],
//   assistantStatus: 'ready' | 'processing'
// }

const initialState = {
  user: null,
  theme: 'light',
  notificationsEnabled: true,
  history: [],
  assistantStatus: 'ready',
}

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload }

    case 'LOGOUT':
      return { ...state, user: null, history: [], assistantStatus: 'ready' }

    case 'SET_THEME':
      return { ...state, theme: action.payload }

    case 'SET_NOTIFICATIONS':
      return { ...state, notificationsEnabled: action.payload }

    case 'SET_ASSISTANT_STATUS':
      return { ...state, assistantStatus: action.payload }

    case 'ADD_HISTORY':
      return { ...state, history: [action.payload, ...state.history] }

    case 'DELETE_HISTORY':
      return {
        ...state,
        history: state.history.filter((entry) => entry.id !== action.payload),
      }

    default:
      return state
  }
}

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState, (init) => {
    // Load persisted history from localStorage on init
    const savedHistory = getItem('icst_history')
    const savedTheme = getItem('icst_theme')
    const savedNotifications = getItem('icst_notifications')
    const savedUser = getItem('icst_user')

    return {
      ...init,
      user: savedUser || null,
      theme: savedTheme || 'light',
      notificationsEnabled:
        savedNotifications !== null ? savedNotifications !== 'false' : true,
      history: Array.isArray(savedHistory) ? savedHistory : [],
    }
  })

  // Persist history to localStorage whenever it changes
  useEffect(() => {
    setItem('icst_history', state.history)
  }, [state.history])

  // Apply theme class to document root whenever theme changes
  useEffect(() => {
    const root = document.documentElement
    if (state.theme === 'dark') {
      root.classList.add('dark')
      root.classList.remove('light')
    } else {
      root.classList.add('light')
      root.classList.remove('dark')
    }
  }, [state.theme])

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  )
}

export function useAppContext() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider')
  }
  return context
}

export default AppContext
