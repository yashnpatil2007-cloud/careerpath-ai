import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Loader2, PlayCircle, UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import StatusAlert from '../components/StatusAlert'
import Logo from '../components/Logo'

export default function RegisterPage() {
  const { signUp, enterDemoMode, isSupabaseConfigured } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const validate = () => {
    const next = {}
    if (!fullName.trim() || fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.'
    }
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
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    setSuccessMsg('')
    if (!validate()) return

    setSubmitting(true)
    try {
      const result = await signUp({ fullName, email, password })
      if (result?.session) {
        navigate('/dashboard', { replace: true })
      } else {
        setSuccessMsg(
          'Account created! Please check your email inbox to confirm your address before signing in.'
        )
      }
    } catch (err) {
      setSubmitError(err.message || 'Registration failed. Please check your details.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDemoAccess = async () => {
    await enterDemoMode()
    navigate('/assessment', { replace: true })
  }

  return (
    <div className="flex min-h-[calc(100vh-10rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <Logo />
          </Link>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-navy-900">
            Create Your Student Account
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Save your multi-step career assessment and track personalized recommendations.
          </p>
        </div>

        <div className="card-surface p-6 sm:p-8">
          {!isSupabaseConfigured && (
            <StatusAlert
              variant="warning"
              title="Supabase Credentials Not Configured"
              className="mb-5"
            >
              Real account registration requires Supabase configuration in <code className="font-mono">.env</code>.
              Use Demo Mode below to test the assessment locally.
            </StatusAlert>
          )}

          {submitError && (
            <StatusAlert variant="error" title="Registration Error" className="mb-5">
              {submitError}
            </StatusAlert>
          )}

          {successMsg && (
            <StatusAlert variant="success" title="Registration Successful" className="mb-5">
              {successMsg}
            </StatusAlert>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="label-text">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Priya Sharma"
                className="input-field"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="label-text">
                Email Address
              </label>
              <input
                id="reg-email"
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
              <label htmlFor="reg-password" className="label-text">
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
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

            <div>
              <label htmlFor="reg-confirm" className="label-text">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="reg-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="input-field pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">{errors.confirmPassword}</p>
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
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  <span>Create Account</span>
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
                <span>Try Demo Assessment Without Account</span>
              </button>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-800">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
