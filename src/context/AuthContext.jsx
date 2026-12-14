import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient'
import { fetchStudentProfile } from '../services/studentService'

const DEMO_SESSION_KEY = 'careerpath_demo_session_active'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [demoActive, setDemoActive] = useState(() => {
    if (isSupabaseConfigured) return false
    return localStorage.getItem(DEMO_SESSION_KEY) === 'true'
  })
  const [loading, setLoading] = useState(true)

  const refreshProfile = async (targetUserId) => {
    try {
      const { data } = await fetchStudentProfile(targetUserId)
      setProfile(data)
    } catch {
      setProfile(null)
    }
  }

  useEffect(() => {
    let active = true

    if (!isSupabaseConfigured || !supabase) {
      if (localStorage.getItem(DEMO_SESSION_KEY) === 'true') {
        refreshProfile(null).finally(() => {
          if (active) setLoading(false)
        })
      } else {
        setLoading(false)
      }
      return () => {
        active = false
      }
    }

    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        if (!active) return
        setUser(session?.user ?? null)
        if (session?.user) {
          refreshProfile(session.user.id)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      setUser(session?.user ?? null)
      if (session?.user) {
        refreshProfile(session.user.id)
      } else {
        setProfile(null)
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const signUp = async ({ fullName, email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        'Supabase authentication is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env to enable real registration.'
      )
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
        },
      },
    })

    if (error) {
      throw new Error(error.message)
    }

    return data
  }

  const signIn = async ({ email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        'Supabase authentication is not configured. Remote login cannot proceed without Supabase credentials.'
      )
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (error) {
      throw new Error(error.message)
    }

    return data
  }

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signOut()
      if (error) throw new Error(error.message)
      setUser(null)
      setProfile(null)
      return
    }

    localStorage.removeItem(DEMO_SESSION_KEY)
    setDemoActive(false)
    setProfile(null)
  }

  const enterDemoMode = async () => {
    if (isSupabaseConfigured) return
    localStorage.setItem(DEMO_SESSION_KEY, 'true')
    setDemoActive(true)
    await refreshProfile(null)
  }

  const value = useMemo(() => {
    const isAuthenticated = isSupabaseConfigured ? Boolean(user) : demoActive
    return {
      user,
      profile,
      loading,
      isSupabaseConfigured,
      isDemoMode: !isSupabaseConfigured,
      demoActive,
      isAuthenticated,
      signUp,
      signIn,
      signOut,
      enterDemoMode,
      refreshProfile: () => refreshProfile(user?.id ?? null),
    }
  }, [user, profile, loading, demoActive])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
