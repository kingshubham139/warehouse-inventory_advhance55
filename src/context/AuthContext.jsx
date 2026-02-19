import { createContext, useContext, useState, useCallback } from 'react'
import { loadSession, saveSession, clearSession, logActivity } from '../utils/storage'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadSession())

  const login = useCallback((userData) => {
    saveSession(userData)
    setUser({ username: userData.username, role: userData.role, displayName: userData.displayName })
    logActivity('login', `${userData.displayName} logged in as ${userData.role}`)
  }, [])

  const logout = useCallback(() => {
    logActivity('login', `${user?.displayName || 'User'} logged out`)
    clearSession()
    setUser(null)
  }, [user])

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
