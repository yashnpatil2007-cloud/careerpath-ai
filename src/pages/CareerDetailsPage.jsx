import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Layers,
  Sparkles,
} from 'lucide-react'
import { CAREERS_DATA } from '../data/careersData'
import { useAuth } from '../context/AuthContext'

export default function CareerDetailsPage() {
  const { careerId } = useParams()
  const { isAuthenticated } = useAuth()

  const career = CAREERS_DATA.find((item) => item.id === careerId)

  if (!career) {
    return (
      <div className="container-page py-20 text-center">
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-subtle">
          <h1 className="text-xl font-bold text-navy-900">Career Profile Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">
            The career path you requested could not be found in our directory.
          </p>
          <Link to="/explore" className="btn-primary mt-6">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Explore Careers</span>
          </Link>
        </div>
      </div>
    )
  }

  const related = CAREERS_DATA.filter((item) =>
    (career.relatedCareers || []).includes(item.id)
  )

  return (
    <div className="py-10 lg:py-14">
      <div className="container-page">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Explore Careers</span>
        </Link>

        {/* Hero Header Card */}
        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-subtle sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div className="max-w-3xl">
              <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                {career.category}
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
                {career.title}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                {career.overview}
              </p>
            </div>

            <div className="shrink-0">
              <Link
                to={isAuthenticated ? '/assessment' : '/register'}
                className="btn-primary"
              >
                <Sparkles className="h-4 w-4" />
                <span>Check Your Match Score</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            {/* Required Qualifications */}
            <section className="card-surface p-6">
              <div className="flex items-center gap-2.5">
                <GraduationCap className="h-5 w-5 text-indigo-600" />
                <h2 className="text-lg font-bold text-navy-900">Required Qualifications</h2>
              </div>
              <p className="mt-2 text-sm text-slate-600">{career.educationalRequirements}</p>
              <ul className="mt-4 space-y-2.5">
                {career.qualifications.map((qual) => (
                  <li key={qual} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{qual}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Career Development Path */}
            <section className="card-surface p-6">
              <div className="flex items-center gap-2.5">
                <Layers className="h-5 w-5 text-indigo-600" />
                <h2 className="text-lg font-bold text-navy-900">Career Development Path</h2>
              </div>
              <div className="mt-5 space-y-4">
                {career.careerPath.map((step, index) => (
                  <div
                    key={step.stage}
                    className="relative flex gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-white">
                      {index + 1}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                          {step.stage}
                        </span>
                        <span className="text-xs text-slate-400">•</span>
                        <span className="text-xs font-medium text-slate-500">
                          {step.experience}
                        </span>
                      </div>
                      <h3 className="mt-1 text-sm font-bold text-navy-900">{step.title}</h3>
                      <p className="mt-1 text-sm text-slate-600">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Suggested Learning Resources */}
            <section className="card-surface p-6">
              <div className="flex items-center gap-2.5">
                <BookOpen className="h-5 w-5 text-indigo-600" />
                <h2 className="text-lg font-bold text-navy-900">Suggested Learning Resources</h2>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {career.learningResources.map((res) => (
                  <a
                    key={res.title}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 transition-colors hover:border-indigo-300 hover:bg-indigo-50/40"
                  >
                    <div>
                      <p className="text-xs font-semibold text-indigo-600">
                        {res.type} • {res.provider}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-navy-900">{res.title}</p>
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" />
                  </a>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            {/* Important Skills */}
            <section className="card-surface p-6">
              <h2 className="text-base font-bold text-navy-900">Important Skills</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {career.requiredSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>

            {/* Possible Job Roles */}
            <section className="card-surface p-6">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-indigo-600" />
                <h2 className="text-base font-bold text-navy-900">Possible Job Roles</h2>
              </div>
              <ul className="mt-4 space-y-2">
                {career.jobRoles.map((role) => (
                  <li
                    key={role}
                    className="rounded-lg bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700"
                  >
                    {role}
                  </li>
                ))}
              </ul>
            </section>

            {/* Related Careers */}
            {related.length > 0 && (
              <section className="card-surface p-6">
                <h2 className="text-base font-bold text-navy-900">Related Career Options</h2>
                <div className="mt-4 space-y-3">
                  {related.map((item) => (
                    <Link
                      key={item.id}
                      to={`/careers/${item.id}`}
                      className="flex items-center justify-between rounded-xl border border-slate-200/80 p-3.5 transition-colors hover:border-indigo-300 hover:bg-slate-50"
                    >
                      <div>
                        <p className="text-sm font-semibold text-navy-900">{item.title}</p>
                        <p className="text-xs text-slate-500">{item.category}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-400" />
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </aside>
        </div>
      </div>
    </div>
  )
}
