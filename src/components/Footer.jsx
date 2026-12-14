import { Link } from 'react-router-dom'
import Logo from './Logo'

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-navy-950 text-slate-300">
      <div className="container-page py-12 lg:py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo light />
            <p className="text-sm font-medium text-indigo-200">
              Discover Your Potential. Build Your Future.
            </p>
            <p className="text-xs leading-relaxed text-slate-400">
              An AI-ready student career guidance platform combining academic strengths,
              personal interests, hobbies, skills, and work preferences to help students
              make informed career decisions.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Project
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-white transition-colors">
                  Explore Careers
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Student Workspace
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link to="/assessment" className="hover:text-white transition-colors">
                  Multi-Step Assessment
                </Link>
              </li>
              <li>
                <Link to="/recommendations" className="hover:text-white transition-colors">
                  Career Recommendations
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Student Login
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Architecture & ML Readiness
            </h3>
            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              Current milestone uses a transparent rule-based prototype engine paired with
              Supabase authentication and PostgreSQL persistence, structured for seamless
              integration with a Python Scikit-learn recommendation API.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} CareerPath AI. Academic Final-Year Engineering Project.</p>
          <p>Built with React, Tailwind CSS, Recharts & Supabase</p>
        </div>
      </div>
    </footer>
  )
}
