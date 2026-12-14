import { Link } from 'react-router-dom'
import { ArrowRight, GraduationCap } from 'lucide-react'

export default function CareerCard({ career }) {
  return (
    <article className="card-interactive flex h-full flex-col justify-between p-6">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
            {career.category}
          </span>
        </div>

        <h3 className="mt-3.5 text-lg font-bold text-navy-900">{career.title}</h3>

        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {career.shortDescription}
        </p>

        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Key Skills
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {career.requiredSkills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
          <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-navy-700" />
          <span>{career.educationalRequirements}</span>
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <Link
          to={`/careers/${career.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-800"
        >
          <span>Explore Details</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  )
}
