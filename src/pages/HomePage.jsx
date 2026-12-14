import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  UserCheck,
  BarChart3,
  BookOpen,
} from 'lucide-react'
import { CAREER_CATEGORIES, CAREERS_DATA } from '../data/careersData'
import CategoryIcon from '../components/CategoryIcon'
import { useAuth } from '../context/AuthContext'

const FEATURES = [
  {
    icon: Layers,
    title: 'Beyond Academic Marks',
    description:
      'Evaluates creative arts, sports, coding, leadership, volunteering, and personal hobbies alongside classroom subjects.',
  },
  {
    icon: Target,
    title: 'Multi-Dimensional Profiling',
    description:
      'Captures 7 core technical and soft skills, learning styles, collaboration preferences, and work-environment fit.',
  },
  {
    icon: BarChart3,
    title: 'Explainable Career Matching',
    description:
      'Every recommendation displays clear alignment reasons, existing strengths, skills to develop, and actionable next steps.',
  },
  {
    icon: ShieldCheck,
    title: 'Private & ML-Ready Architecture',
    description:
      'Built on Supabase Row Level Security so student records stay private, with modular hooks for future Scikit-learn models.',
  },
]

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Create Student Profile',
    description:
      'Register securely or explore in Demo Mode to store your academic background and assessment history.',
  },
  {
    step: '02',
    title: 'Complete 5-Step Assessment',
    description:
      'Share your subjects, hobbies (creative, tech, sports, business, social), skill proficiencies, and personality preferences.',
  },
  {
    step: '03',
    title: 'Review Transparent Matches',
    description:
      'Receive ranked career alignments scored across academics, interests, skills, and work-style compatibility.',
  },
  {
    step: '04',
    title: 'Plan Your Roadmap',
    description:
      'Inspect qualification pathways, job roles, career progressions, and curated learning resources for each career.',
  },
]

const WHY_CHOOSE_POINTS = [
  {
    icon: Compass,
    title: 'Whole-Student Perspective',
    description:
      'Students are more than test scores. Whether you enjoy photography, cricket, robotics, or public speaking, every interest informs your profile.',
  },
  {
    icon: BookOpen,
    title: 'Structured & Honest Prototype',
    description:
      'Uses transparent rule-based scoring today with clear factor breakdowns—without black-box hype or fabricated ML claims.',
  },
  {
    icon: UserCheck,
    title: 'Built for Academic & Real Guidance',
    description:
      'Designed as a scalable EdTech SaaS workspace with clean separation between UI, student data persistence, and future Python ML inference.',
  },
]

export default function HomePage() {
  const { isAuthenticated } = useAuth()

  const categoryCounts = CAREER_CATEGORIES.map((cat) => ({
    ...cat,
    count: CAREERS_DATA.filter((c) => c.category === cat.name).length,
  }))

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-indigo-50/70 via-slate-50/40 to-transparent"
          aria-hidden="true"
        />
        <div className="container-page relative py-16 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-7"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-800">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                <span>Discover Your Potential. Build Your Future.</span>
              </div>

              <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl lg:text-5xl lg:leading-[1.12]">
                Discover the Career That Matches Your Potential
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                CareerPath AI helps students navigate career choices by analyzing academic
                performance, technical and soft skills, personal hobbies, extracurricular
                activities, and personality preferences—turning self-discovery into a clear,
                actionable roadmap.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to={isAuthenticated ? '/assessment' : '/register'}
                  className="btn-primary px-6 py-3 text-sm"
                >
                  <span>{isAuthenticated ? 'Start Assessment' : 'Get Started'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/explore" className="btn-secondary px-6 py-3 text-sm">
                  <span>Explore Careers</span>
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  9 Career Domains
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  5-Step Holistic Assessment
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Transparent Match Breakdown
                </span>
              </div>
            </motion.div>

            {/* Illustrative Product Preview Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-elevated">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                      Sample Profile Preview
                    </p>
                    <h2 className="mt-0.5 text-base font-bold text-navy-900">
                      Holistic Career Fit Analysis
                    </h2>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                    Prototype View
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  {[
                    {
                      role: 'UX / UI Product Designer',
                      domain: 'Arts & Design',
                      score: '89% Alignment',
                      width: '89%',
                      tags: ['Graphic design', 'Psychology', 'Creativity'],
                    },
                    {
                      role: 'Software Engineer',
                      domain: 'Engineering & Tech',
                      score: '84% Alignment',
                      width: '84%',
                      tags: ['Coding', 'Problem-solving', 'Math'],
                    },
                    {
                      role: 'Product Manager',
                      domain: 'Business & Management',
                      score: '79% Alignment',
                      width: '79%',
                      tags: ['Leadership', 'Entrepreneurship', 'Strategy'],
                    },
                  ].map((item) => (
                    <div
                      key={item.role}
                      className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-navy-900">{item.role}</p>
                          <p className="text-xs text-slate-500">{item.domain}</p>
                        </div>
                        <span className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700">
                          {item.score}
                        </span>
                      </div>
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-navy-800 to-indigo-600"
                          style={{ width: item.width }}
                        />
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200/80"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <p className="mt-4 text-center text-[11px] text-slate-400">
                  Illustrative sample output. Take the assessment to generate your personalized breakdown.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 lg:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Platform Capabilities
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              Designed Around the Whole Student
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Academic marks tell only part of the story. CareerPath AI brings together your
              passions, extracurricular habits, skill strengths, and work preferences.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => {
              const Icon = feature.icon
              return (
                <div key={feature.title} className="card-surface p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-navy-900">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {feature.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="border-y border-slate-200/80 bg-white py-16 lg:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              How It Works
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              Four Steps From Uncertainty to Direction
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              A structured workflow built to capture meaningful student context and translate it
              into practical career roadmaps.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-xl border border-slate-200 bg-slate-50/60 p-6"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-navy-900 to-indigo-600 text-xs font-bold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 text-base font-bold text-navy-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Career Categories Section */}
      <section className="py-16 lg:py-20">
        <div className="container-page">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Career Domains
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                Explore Paths Across 9 Major Industries
              </h2>
              <p className="mt-2 text-sm text-slate-600 sm:text-base">
                Browse curated career profiles with required skills, qualifications, and growth tracks.
              </p>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
            >
              <span>View all careers</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categoryCounts.map((category) => (
              <Link
                key={category.id}
                to={`/explore?category=${encodeURIComponent(category.name)}`}
                className="card-interactive group p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${category.accent} text-white shadow-sm`}
                  >
                    <CategoryIcon name={category.icon} className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    {category.count} roles
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-navy-900 group-hover:text-indigo-700 transition-colors">
                  {category.name}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {category.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose CareerPath AI */}
      <section className="border-t border-slate-200/80 bg-white py-16 lg:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Why Choose CareerPath AI
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              Clarity Without Guesswork
            </h2>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {WHY_CHOOSE_POINTS.map((point) => {
              const Icon = point.icon
              return (
                <div key={point.title} className="rounded-xl border border-slate-200 bg-slate-50/50 p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-navy-900">{point.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {point.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="py-16 lg:py-20">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-2xl bg-navy-900 px-6 py-12 text-center shadow-elevated sm:px-12 lg:py-16">
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Ready to Map Your Strengths to Real Career Paths?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                Complete the 5-step student assessment to evaluate your academics, hobbies,
                skills, and work preferences in one place.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  to={isAuthenticated ? '/assessment' : '/register'}
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-navy-900 shadow-sm transition-colors hover:bg-slate-100"
                >
                  <span>{isAuthenticated ? 'Go to Assessment' : 'Create Student Account'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
                >
                  <span>Learn About the Project</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
