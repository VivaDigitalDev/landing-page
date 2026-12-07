import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from './firebaseClient.js'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [state, setState] = useState({ loading: true, user: null, perfil: null })

  useEffect(() => {
    return onAuthStateChanged(auth, async (user) => {
      if (!user) return setState({ loading: false, user: null, perfil: null })
      const snap = await getDoc(doc(db, 'users', user.uid))
      const perfil = snap.exists() ? snap.data() : null
      setState({ loading: false, user, perfil })
    })
  }, [])

  const value = {
    ...state,
    esAdmin: state.perfil?.role === 'admin',
    clientId: state.perfil?.clientId || null,
    login: (email, password) => signInWithEmailAndPassword(auth, email, password),
    logout: () => signOut(auth),
  }

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export const useAuth = () => useContext(AuthCtx)
