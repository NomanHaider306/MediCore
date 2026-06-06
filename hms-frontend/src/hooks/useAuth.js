import { useMemo } from 'react'

export function useAuth() {
  const user = useMemo(() => {
    try {
      return JSON.parse(sessionStorage.getItem('hmsUser') || 'null')
    } catch {
      return null
    }
  }, [])

  function logout() {
    sessionStorage.removeItem('hmsUser')
    window.location.href = '/'
  }

  return { user, logout, isLoggedIn: !!user }
}
