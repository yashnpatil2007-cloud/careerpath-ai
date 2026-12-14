import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Cpu,
  Eye,
  Lightbulb,
  Target,
  Users,
} from 'lucide-react'

const OBJECTIVES = [
  'Evaluate students holistically across academics, technical skills, soft skills, hobbies, and personality traits.',
  'Eliminate narrow stream-based bias by honoring non-academic interests such as sports, arts, entrepreneurship, and social leadership.',
  'Provide transparent career alignment insights, skill gap guidance, and structured educational roadmaps.',
  'Deliver a secure, modular web architecture ready for future integration with a Python Scikit-learn Machine Learning API.',
]

const BENEFITS = [
  {
    icon: Compass,
    title: 'Clear Self-Discovery',
    description:
      'Students gain a structured view of how their everyday hobbies and favorite subjects connect to real professions.',
  },
  {
    icon: Target,
    title: 'Actionable Skill Roadmaps',
    description:
      'Instead of vague labels, students see which strengths to leverage and which foundational skills to improve next.',
  },
  {
    icon: Users,
    title: 'Inclusive of Diverse Talents',
    description:
      'Supports 9 broad industries spanning STEM, healthcare, design, finance, sports, public service, and media.',
  },
  {
    icon: Cpu,
    title: 'ML-Ready Architecture',
    description:
      'Clean data schema and decoupled recommendation engine designed to connect seamlessly to a trained Scikit-learn backend.',
  },
]

export default function AboutPage() {
  return (
    <div>
      {/* Header */}
      <section className="border-b border-slate-200 bg-white py-14 lg:py-18">
        <div className="container-page">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                About CareerPath AI
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
                Helping Students Make Informed, Whole-Person Career Decisions
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                CareerPath AI is a final-year engineering project designed as a modern EdTech
                SaaS platform. Our goal is to replace guesswork and one-size-fits-all career
                advice with structured multi-factor student profiling.
              </p>
            </div>

            {/* Clean Architectural SVG Diagram */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  System Architecture Overview
                </p>
                <div className="mt-4 space-y-3">
                  <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
                    <p className="text-xs font-semibold text-indigo-600">1. Input Layer</p>
                    <p className="mt-0.5 text-sm font-semibold text-navy-900">
                      Academics + Skills + Hobbies + Personality
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <div className="h-4 w-0.5 bg-indigo-300" />
                  </div>
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 p-3.5">
                    <p className="text-xs font-semibold text-indigo-700">
                      2. Recommendation Engine (Modular)
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-navy-900">
                      Rule-Based Prototype → Future Scikit-learn API
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <div className="h-4 w-0.5 bg-indigo-300" />
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
                    <p className="text-xs font-semibold text-emerald-600">3. Output & Persistence</p>
                    <p className="mt-0.5 text-sm font-semibold text-navy-900">
                      Supabase PostgreSQL + Career Roadmaps
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Statement & Proposed Solution */}
      <section className="py-14 lg:py-16">
        <div className="container-page grid gap-6 lg:grid-cols-2">
          <div className="card-surface p-7">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-navy-900">Problem Statement</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Many high school and undergraduate students choose academic streams or career
              tracks based solely on exam percentages, peer pressure, or limited awareness of
              emerging industries. Traditional counseling often overlooks personal hobbies,
              creative pursuits, sports involvement, leadership habits, and preferred work
              environments—leading to career dissatisfaction and skill mismatches.
            </p>
          </div>

          <div className="card-surface p-7">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
              <Lightbulb className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-navy-900">Proposed Solution</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              CareerPath AI introduces a structured five-step assessment covering academic
              background, non-academic interests across six diverse categories, seven skill
              proficiencies, and personality preferences. In this prototype milestone, a
              transparent weighted scoring engine explains each career match, while student
              profiles and assessments persist securely in Supabase—ready to connect with a
              trained Scikit-learn model in the next phase.
            </p>
          </div>
        </div>
      </section>

      {/* Objectives & Vision / Mission */}
      <section className="border-y border-slate-200 bg-white py-14 lg:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-2xl font-bold text-navy-900">Project Objectives</h2>
            <p className="mt-2 text-sm text-slate-600">
              Core milestones guiding the design and engineering of CareerPath AI:
            </p>
            <ul className="mt-6 space-y-3.5">
              {OBJECTIVES.map((obj) => (
                <li key={obj} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <span className="text-sm leading-relaxed text-slate-700">{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-6">
              <div className="flex items-center gap-2.5 text-navy-900">
                <Eye className="h-5 w-5 text-indigo-600" />
                <h3 className="text-base font-bold">Our Vision</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                To make thoughtful, personalized career discovery accessible to every student,
                bridging the gap between classroom education, personal passions, and fulfilling
                professions.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-6">
              <div className="flex items-center gap-2.5 text-navy-900">
                <Target className="h-5 w-5 text-indigo-600" />
                <h3 className="text-base font-bold">Our Mission</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                Build an intuitive, privacy-first guidance platform that honors every student’s
                unique mix of academic aptitude, hobbies, skills, and personality traits.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits for Students */}
      <section className="py-14 lg:py-16">
        <div className="container-page">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-navy-900">Benefits for Students</h2>
            <p className="mt-2 text-sm text-slate-600">
              How CareerPath AI supports students at high school, diploma, and university stages.
            </p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon
              return (
                <div key={benefit.title} className="card-surface p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-navy-900">{benefit.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {benefit.description}
                  </p>
                </div>
              )
            })}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-4">
            <Link to="/explore" className="btn-primary">
              <span>Explore Career Directory</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/register" className="btn-secondary">
              <span>Start Your Student Profile</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
