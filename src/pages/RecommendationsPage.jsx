import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardList,
  Compass,
  GraduationCap,
  Info,
  Loader2,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { useAuth } from '../context/AuthContext'
import { fetchLatestAssessment } from '../services/studentService'
import {
  computeRuleBasedRecommendations,
  SAMPLE_DEMO_ASSESSMENT,
} from '../services/recommendationEngine'
import StatusAlert from '../components/StatusAlert'
import { openCareerChatbot } from '../components/CareerChatbot'

export default function RecommendationsPage() {
  const { user } = useAuth()
  const location = useLocation()

  const [loading, setLoading] = useState(true)
  const [recommendations, setRecommendations] = useState(null)
  const [activeCareerIdx, setActiveCareerIdx] = useState(0)
  const [isSampleView, setIsSampleView] = useState(false)
  const [storageSource, setStorageSource] = useState('')

  useEffect(() => {
    let active = true

    async function loadData() {
      // Check if navigated directly from assessment submission
      if (location.state?.recommendations) {
        setRecommendations(location.state.recommendations)
        setStorageSource(location.state.storageSource || '')
        setIsSampleView(false)
        setLoading(false)
        return
      }

      try {
        const { data, source } = await fetchLatestAssessment(user?.id ?? null)
        if (!active) return

        if (data) {
          const normalized = {
            personalInfo: data.personal_info,
            academicInfo: data.academic_info,
            interests: data.interests,
            skills: data.skills,
            personality: data.personality,
          }
          const result = computeRuleBasedRecommendations(normalized)
          setRecommendations(result)
          setStorageSource(source)
          setIsSampleView(false)
        } else {
          setRecommendations(null)
        }
      } catch {
        if (active) setRecommendations(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadData()
    return () => {
      active = false
    }
  }, [user, location.state])

  const handleLoadSample = () => {
    const sampleResult = computeRuleBasedRecommendations(SAMPLE_DEMO_ASSESSMENT)
    setRecommendations(sampleResult)
    setIsSampleView(true)
    setActiveCareerIdx(0)
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        <p className="text-sm font-medium text-slate-600">
          Loading your career recommendations...
        </p>
      </div>
    )
  }

  if (!recommendations) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-subtle">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <ClipboardList className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-navy-900">
            No Assessment Submitted Yet
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Complete the 5-step student assessment to generate personalized career
            recommendations based on your academics, hobbies, skills, and preferences.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to="/assessment" className="btn-primary">
              <span>Start 5-Step Assessment</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button type="button" onClick={handleLoadSample} className="btn-secondary">
              <span>Preview Sample Results</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  const topList = recommendations.topRecommendations || []
  const selectedCareer = topList[activeCareerIdx] || topList[0]

  const chartData = selectedCareer
    ? [
        { factor: 'Academics', score: selectedCareer.breakdown.academics },
        { factor: 'Interests', score: selectedCareer.breakdown.interests },
        { factor: 'Skills', score: selectedCareer.breakdown.skills },
        { factor: 'Personality', score: selectedCareer.breakdown.personality },
      ]
    : []

  return (
    <div className="py-10 lg:py-14">
      <div className="container-page">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Career Recommendation Report
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
              Your Matched Career Pathways
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Generated using our{' '}
              <span className="font-semibold text-navy-900">
                {recommendations.engineLabel || 'Transparent Rule-Based Prototype Engine'}
              </span>
              {storageSource === 'supabase' && ' • Saved in Supabase PostgreSQL'}
              {storageSource === 'demo-local' && ' • Saved locally in Demo Mode'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                openCareerChatbot(
                  selectedCareer
                    ? `Explain why ${selectedCareer.title} matches my profile and suggest a 3-month learning roadmap.`
                    : ''
                )
              }
              className="btn-accent"
            >
              <Sparkles className="h-4 w-4" />
              <span>Ask AI Counselor</span>
            </button>
            <Link to="/assessment" className="btn-secondary">
              <RefreshCw className="h-4 w-4" />
              <span>Update Assessment</span>
            </Link>
          </div>
        </div>

        {/* Transparency Notice */}
        <StatusAlert
          variant={isSampleView ? 'warning' : 'info'}
          title={
            isSampleView
              ? 'Viewing Sample Demonstration Results'
              : 'Prototype Logic & Future ML Integration'
          }
          className="mt-6"
        >
          {isSampleView ? (
            <span>
              These results are generated from a sample demonstration student profile.{' '}
              <Link to="/assessment" className="font-semibold underline">
                Complete your own assessment
              </Link>{' '}
              for personalized results.
            </span>
          ) : (
            <span>
              In this current academic milestone, matches are computed transparently using weighted
              rules across your subjects, hobbies, skills, and personality preferences—structured
              for future replacement by a trained Python Scikit-learn API.
            </span>
          )}
        </StatusAlert>

        {/* Main Split Layout */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left Column: Ranked Recommendations */}
          <div className="space-y-4 lg:col-span-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Top {topList.length} Recommended Careers
            </h2>
            {topList.map((item, idx) => {
              const active = idx === activeCareerIdx
              return (
                <button
                  key={item.careerId}
                  type="button"
                  onClick={() => setActiveCareerIdx(idx)}
                  className={`w-full rounded-xl border p-5 text-left transition-all ${
                    active
                      ? 'border-indigo-600 bg-white shadow-card ring-1 ring-indigo-600'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold text-indigo-600">
                        #{idx + 1} • {item.category}
                      </span>
                      <h3 className="mt-1 text-base font-bold text-navy-900">
                        {item.title}
                      </h3>
                    </div>
                    <span
                      className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold ${
                        item.matchScore >= 80
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-indigo-50 text-indigo-700'
                      }`}
                    >
                      {item.matchScore}% Match
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {item.shortDescription}
                  </p>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-navy-900 to-indigo-600"
                      style={{ width: `${item.matchScore}%` }}
                    />
                  </div>
                </button>
              )
            })}
          </div>

          {/* Right Column: Detailed Explanation Panel */}
          {selectedCareer && (
            <div className="space-y-6 lg:col-span-7">
              <div className="card-surface p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
                  <div>
                    <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {selectedCareer.matchTier} • {selectedCareer.category}
                    </span>
                    <h2 className="mt-2.5 text-2xl font-extrabold text-navy-900">
                      {selectedCareer.title}
                    </h2>
                  </div>
                  <Link
                    to={`/careers/${selectedCareer.careerId}`}
                    className="btn-primary text-xs sm:text-sm"
                  >
                    <span>Full Career Details</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                {/* Factor Breakdown Chart */}
                <div className="mt-6">
                  <h3 className="text-sm font-bold text-navy-900">
                    Alignment Breakdown by Profile Dimension
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Percentage contribution of each assessment factor toward this career match.
                  </p>
                  <div className="mt-4 h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={chartData}
                        margin={{ top: 8, right: 16, left: -12, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis
                          dataKey="factor"
                          tick={{ fontSize: 12, fill: '#334e68' }}
                        />
                        <YAxis
                          domain={[0, 100]}
                          tick={{ fontSize: 12, fill: '#64748b' }}
                        />
                        <Tooltip
                          formatter={(val) => [`${val}%`, 'Factor Alignment']}
                          contentStyle={{
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                            fontSize: '12px',
                          }}
                        />
                        <Bar
                          dataKey="score"
                          fill="#4f46e5"
                          radius={[6, 6, 0, 0]}
                          barSize={42}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Why This Career Fits */}
                <div className="mt-6">
                  <div className="flex items-center gap-2 text-navy-900">
                    <Compass className="h-4 w-4 text-indigo-600" />
                    <h3 className="text-sm font-bold">Reasons Behind This Recommendation</h3>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {selectedCareer.reasons.map((reason) => (
                      <li
                        key={reason}
                        className="flex items-start gap-2.5 text-sm text-slate-700"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Strengths & Skills to Improve */}
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4">
                    <div className="flex items-center gap-2 text-emerald-900">
                      <Award className="h-4 w-4 text-emerald-600" />
                      <h3 className="text-sm font-bold">Relevant Student Strengths</h3>
                    </div>
                    <ul className="mt-2.5 space-y-1.5 text-xs font-medium text-emerald-900">
                      {selectedCareer.studentStrengths.map((str) => (
                        <li key={str}>• {str}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-4">
                    <div className="flex items-center gap-2 text-amber-900">
                      <TrendingUp className="h-4 w-4 text-amber-600" />
                      <h3 className="text-sm font-bold">Skills to Develop</h3>
                    </div>
                    <ul className="mt-2.5 space-y-1.5 text-xs font-medium text-amber-900">
                      {selectedCareer.skillsToImprove.map((imp) => (
                        <li key={imp}>• {imp}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Educational Requirements */}
                <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-navy-900">
                    <GraduationCap className="h-4 w-4 text-indigo-600" />
                    <h3 className="text-sm font-bold">Educational Requirements</h3>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-700">
                    {selectedCareer.educationalRequirements}
                  </p>
                </div>

                {/* Suggested Next Steps */}
                <div className="mt-6">
                  <div className="flex items-center gap-2 text-navy-900">
                    <Info className="h-4 w-4 text-indigo-600" />
                    <h3 className="text-sm font-bold">Suggested Next Steps</h3>
                  </div>
                  <ol className="mt-3 space-y-2.5">
                    {selectedCareer.nextSteps.map((step, i) => (
                      <li
                        key={step}
                        className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50/70 p-3 text-sm text-slate-700"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[11px] font-bold text-white">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
