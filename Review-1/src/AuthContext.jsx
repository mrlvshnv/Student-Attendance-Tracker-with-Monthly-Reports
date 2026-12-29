import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  // The review starts in the teacher demo. Switch accounts from the header.
  const [user, setUser] = useState({ role: 'Teacher', name: 'Ananya Rao' })
  return <AuthContext.Provider value={{ user, setUser }}>{children}</AuthContext.Provider>
}
