import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, LayoutDashboard, LogOut, ArrowRight } from 'lucide-react'
import Logo from './Logo'
import { useAuth } from '../context/AuthContext'

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Explore Careers', to: '/explore' },
  { label: 'How It Works', to: '/#how-it-works', isHash: true },
  { label: 'Contact', to: '/contact' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { isAuthenticated, isDemoMode, signOut, user, profile } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleNavClick = (item, e) => {
    setMobileOpen(false)
    if (item.isHash) {
      e.preventDefault()
      if (location.pathname === '/') {
        const target = document.getElementById('how-it-works')
        if (target) target.scrollIntoView({ behavior: 'smooth' })
      } else {
        navigate('/#how-it-works')
      }
    }
  }

  const handleSignOut = async () => {
    setMobileOpen(false)
    await signOut()
    navigate('/')
  }

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    (isDemoMode ? 'Demo Student' : 'Student')

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link to="/" className="focus:outline-none" aria-label="CareerPath AI Home">
          <Logo />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((item) => {
            if (item.isHash) {
              return (
                <a
                  key={item.label}
                  href={item.to}
                  onClick={(e) => handleNavClick(item, e)}
                  className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-navy-900"
                >
                  {item.label}
                </a>
              )
            }
            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-navy-50 text-navy-900 font-semibold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        {/* Desktop Auth / CTA */}
        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-navy-900 transition-colors hover:bg-slate-100"
              >
                <LayoutDashboard className="h-4 w-4 text-indigo-600" />
                <span>{displayName}</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <LogOut className="h-4 w-4" />
                <span>{isDemoMode ? 'Exit Demo' : 'Sign Out'}</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-navy-900"
              >
                Login
              </Link>
              <Link to="/register" className="btn-primary px-4 py-2">
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-navy-900 lg:hidden"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white lg:hidden">
          <div className="container-page space-y-1 py-4">
            {NAV_LINKS.map((item) =>
              item.isHash ? (
                <a
                  key={item.label}
                  href={item.to}
                  onClick={(e) => handleNavClick(item, e)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  {item.label}
                </a>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive
                        ? 'bg-navy-50 text-navy-900 font-semibold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}

            <div className="mt-4 border-t border-slate-200 pt-4">
              {isAuthenticated ? (
                <div className="flex flex-col gap-2">
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full justify-center"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Student Dashboard</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="btn-secondary w-full justify-center"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>{isDemoMode ? 'Exit Demo Mode' : 'Sign Out'}</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="btn-secondary justify-center"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary justify-center"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
