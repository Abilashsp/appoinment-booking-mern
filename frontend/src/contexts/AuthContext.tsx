import React, { createContext, useEffect, useState } from 'react'
import { getCurrentUser, logout as authLogout } from '../services/auth'

type AuthContextType = {
  user: any | null
  setUser: (u: any | null) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  setUser: () => {},
  logout: () => {},
})

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(getCurrentUser())

  // keep context in sync if another tab logs in/out
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === 'appointment_user') {
        setUser(getCurrentUser())
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  function logout() {
    authLogout()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthContext
