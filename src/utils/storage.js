/**
 * localStorage utility wrappers.
 * All calls are wrapped in try/catch to handle QuotaExceededError
 * and private browsing restrictions gracefully.
 * Full implementation: Task 2
 */

export function getItem(key) {
  try {
    const value = localStorage.getItem(key)
    if (value === null) return null
    try {
      return JSON.parse(value)
    } catch {
      return value
    }
  } catch {
    return null
  }
}

export function setItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function removeItem(key) {
  try {
    localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}
