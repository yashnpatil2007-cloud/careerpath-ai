import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Loader2, LogIn, PlayCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import StatusAlert from '../components/StatusAlert'
import Logo from '../components/Logo'

export default function LoginPage() {
  const { signIn, enterDemoMode, isSupabaseConfigured } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from?.pathname || '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const validate = () => {
    const next = {}
    if (!email.trim()) {
      next.email = 'Email address is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.'
    }
    if (!password) {
      next.password = 'Password is required.'
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setAuthError('')
    if (!validate()) return

    setSubmitting(true)
    try {
      await signIn({ email, password })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setAuthError(err.message || 'Authentication failed. Please verify your credentials.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDemoAccess = async () => {
    await enterDemoMode()
    navigate(redirectTo, { replace: true })
  }

  return (
    <div className="flex min-h-[calc(100vh-10rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <Logo />
          </Link>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-navy-900">
            Sign in to CareerPath AI
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Access your saved student profile, assessment progress, and career matches.
          </p>
        </div>

        <div className="card-surface p-6 sm:p-8">
          {!isSupabaseConfigured && (
            <StatusAlert
              variant="warning"
              title="Supabase Credentials Not Configured"
              className="mb-5"
            >
              Remote login is disabled because <code className="font-mono">.env</code> keys are
              missing. You can explore the student workspace locally using Demo Mode below.
            </StatusAlert>
          )}

          {authError && (
            <StatusAlert variant="error" title="Sign In Failed" className="mb-5">
              {authError}
            </StatusAlert>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="login-email" className="label-text">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.edu"
                className="input-field"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="label-text">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full justify-center py-2.5"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          {!isSupabaseConfigured && (
            <div className="mt-5 border-t border-slate-200 pt-5">
              <button
                type="button"
                onClick={handleDemoAccess}
                className="btn-secondary w-full justify-center"
              >
                <PlayCircle className="h-4 w-4 text-indigo-600" />
                <span>Enter Local Demo Workspace</span>
              </button>
              <p className="mt-2 text-center text-xs text-slate-500">
                Runs locally in your browser without remote database persistence.
              </p>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-slate-600">
            New to CareerPath AI?{' '}
            <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-800">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
