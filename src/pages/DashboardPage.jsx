import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  Database,
  GraduationCap,
  Heart,
  Loader2,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react'
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { useAuth } from '../context/AuthContext'
import {
  clearDemoAssessment,
  fetchAssessmentHistory,
} from '../services/studentService'
import {
  computeRuleBasedRecommendations,
  SAMPLE_DEMO_ASSESSMENT,
} from '../services/recommendationEngine'
import { SKILL_DEFINITIONS } from '../data/assessmentOptions'
import StatusAlert from '../components/StatusAlert'
import { openCareerChatbot } from '../components/CareerChatbot'

export default function DashboardPage() {
  const { user, profile, isDemoMode, refreshProfile } = useAuth()

  const [loading, setLoading] = useState(true)
  const [latestAssessment, setLatestAssessment] = useState(null)
  const [historyCount, setHistoryCount] = useState(0)
  const [storageSource, setStorageSource] = useState('')
  const [showingSamplePreview, setShowingSamplePreview] = useState(false)

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      const { data, source } = await fetchAssessmentHistory(user?.id ?? null)
      setStorageSource(source)
      setHistoryCount(data.length)
      if (data.length > 0) {
        setLatestAssessment(data[0])
        setShowingSamplePreview(false)
      } else {
        setLatestAssessment(null)
      }
    } catch {
      setLatestAssessment(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboardData()
  }, [user])

  const handleClearDemo = async () => {
    clearDemoAssessment()
    await refreshProfile()
    await loadDashboardData()
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        <p className="text-sm font-medium text-slate-600">Loading student dashboard...</p>
      </div>
    )
  }

  const activeData = latestAssessment
    ? {
        personalInfo: latestAssessment.personal_info || {},
        academicInfo: latestAssessment.academic_info || {},
        interests: latestAssessment.interests || {},
        skills: latestAssessment.skills || {},
        personality: latestAssessment.personality || {},
        completedAt: latestAssessment.completed_at,
      }
    : showingSamplePreview
    ? { ...SAMPLE_DEMO_ASSESSMENT, completedAt: null }
    : null

  const hasSavedAssessment = Boolean(latestAssessment)
  const recommendationResult = activeData
    ? computeRuleBasedRecommendations(activeData)
    : null

  const studentName =
    activeData?.personalInfo?.name ||
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    (isDemoMode ? 'Demo Student' : 'Student')

  const completionProgress = hasSavedAssessment ? 100 : showingSamplePreview ? 100 : 20

  const radarData = activeData
    ? SKILL_DEFINITIONS.map((s) => ({
        skill: s.label.replace(' skills', ''),
        score: Number(activeData.skills?.[s.key]) || 0,
        fullMark: 5,
      }))
    : []

  const allInterests = activeData
    ? [
        ...(activeData.interests?.selected || []),
        ...(activeData.interests?.custom || []),
      ]
    : []

  return (
    <div className="py-10 lg:py-12">
      <div className="container-page space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-subtle sm:flex-row sm:items-center sm:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                <Database className="h-3.5 w-3.5" />
                {storageSource === 'supabase'
                  ? 'Connected: Supabase PostgreSQL'
                  : 'Local Demo Mode'}
              </span>
              {showingSamplePreview && !hasSavedAssessment && (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                  Sample Demonstration Data
                </span>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
              Welcome back, {studentName}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {hasSavedAssessment
                ? 'Review your saved student profile, holistic skill chart, and matched career tracks.'
                : 'Complete the 5-step career assessment to unlock personalized career recommendations.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link to="/assessment" className="btn-primary">
              <ClipboardCheck className="h-4 w-4" />
              <span>{hasSavedAssessment ? 'Retake Assessment' : 'Start Assessment'}</span>
            </Link>
            <button
              type="button"
              onClick={() => openCareerChatbot()}
              className="btn-accent"
            >
              <Sparkles className="h-4 w-4" />
              <span>Ask AI Counselor</span>
            </button>
            <Link to="/explore" className="btn-secondary">
              <Compass className="h-4 w-4" />
              <span>Explore Careers</span>
            </Link>
          </div>
        </div>

        {/* Empty State Banner when no saved assessment */}
        {!hasSavedAssessment && !showingSamplePreview && (
          <StatusAlert variant="info" title="Your Assessment Is Not Completed Yet">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <span>
                Start the 5-step holistic assessment to store your profile and generate
                recommendations, or load sample demonstration data to preview the dashboard.
              </span>
              <button
                type="button"
                onClick={() => setShowingSamplePreview(true)}
                className="btn-secondary shrink-0 px-3.5 py-1.5 text-xs"
              >
                Load Sample Student Preview
              </button>
            </div>
          </StatusAlert>
        )}

        {showingSamplePreview && !hasSavedAssessment && (
          <StatusAlert variant="warning" title="Displaying Sample Demonstration Data">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <span>
                The charts and recommendations below belong to a sample student profile for
                demonstration. They are not saved to your account.
              </span>
              <button
                type="button"
                onClick={() => setShowingSamplePreview(false)}
                className="btn-secondary shrink-0 px-3.5 py-1.5 text-xs"
              >
                Hide Sample Data
              </button>
            </div>
          </StatusAlert>
        )}

        {/* Top Summary Cards */}
        <div className="grid gap-6 md:grid-cols-3">
          {/* Profile Summary */}
          <div className="card-surface p-6">
            <div className="flex items-center gap-2.5 text-navy-900">
              <User className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-bold">Student Profile Summary</h2>
            </div>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Education Level</dt>
                <dd className="text-right font-semibold text-navy-900">
                  {activeData?.personalInfo?.educationLevel ||
                    profile?.education_level ||
                    'Not set'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Course / Stream</dt>
                <dd className="text-right font-semibold text-navy-900">
                  {activeData?.personalInfo?.currentStream ||
                    profile?.current_stream ||
                    'Not set'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Age</dt>
                <dd className="font-semibold text-navy-900">
                  {activeData?.personalInfo?.age || profile?.age || '—'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Assessment Completion Progress */}
          <div className="card-surface p-6">
            <div className="flex items-center gap-2.5 text-navy-900">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <h2 className="text-base font-bold">Assessment Progress</h2>
            </div>
            <div className="mt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-navy-900">
                  {completionProgress}%
                </span>
                <span className="text-xs font-medium text-slate-500">
                  {hasSavedAssessment ? '5 of 5 steps completed' : 'Profile initialized'}
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-navy-900 to-indigo-600"
                  style={{ width: `${completionProgress}%` }}
                />
              </div>
              <p className="mt-3 text-xs text-slate-500">
                {hasSavedAssessment
                  ? `${historyCount} assessment submission${historyCount > 1 ? 's' : ''} recorded.`
                  : 'Complete all 5 steps to unlock full match analytics.'}
              </p>
            </div>
          </div>

          {/* Recent Assessment Info */}
          <div className="card-surface p-6">
            <div className="flex items-center gap-2.5 text-navy-900">
              <Clock className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-bold">Recent Assessment</h2>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <p className="text-slate-600">
                <span className="font-semibold text-navy-900">Status: </span>
                {hasSavedAssessment
                  ? 'Completed & Analyzed'
                  : showingSamplePreview
                  ? 'Sample Preview Active'
                  : 'Pending Submission'}
              </p>
              <p className="text-xs text-slate-500">
                {activeData?.completedAt
                  ? `Last saved: ${new Date(activeData.completedAt).toLocaleString()}`
                  : 'Engine: Transparent Rule-Based Prototype v1'}
              </p>
              {isDemoMode && hasSavedAssessment && (
                <button
                  type="button"
                  onClick={handleClearDemo}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-800"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Reset Local Demo Data</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Detailed Profile + Charts Grid */}
        {activeData && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Academic & Interests Summary */}
            <div className="space-y-6 lg:col-span-6">
              <div className="card-surface p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-navy-900">
                    <GraduationCap className="h-5 w-5 text-indigo-600" />
                    <h2 className="text-base font-bold">Academic Summary</h2>
                  </div>
                  <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                    {activeData.academicInfo?.percentage || '—'}% Marks
                  </span>
                </div>

                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Strong Subjects
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(activeData.academicInfo?.strongSubjects || []).map((subj) => (
                      <span
                        key={subj}
                        className="rounded-md bg-navy-900 px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        {subj}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    All Studied Subjects
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(activeData.academicInfo?.subjects || []).map((subj) => (
                      <span
                        key={subj}
                        className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {subj}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="card-surface p-6">
                <div className="flex items-center gap-2 text-navy-900">
                  <Heart className="h-5 w-5 text-indigo-600" />
                  <h2 className="text-base font-bold">Interests & Hobbies Summary</h2>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Academic and non-academic pursuits factored into your recommendations.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {allInterests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded-full border border-indigo-200 bg-indigo-50/70 px-3 py-1 text-xs font-semibold text-indigo-800"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Skills Radar Chart */}
            <div className="card-surface flex flex-col justify-between p-6 lg:col-span-6">
              <div>
                <div className="flex items-center gap-2 text-navy-900">
                  <BookOpen className="h-5 w-5 text-indigo-600" />
                  <h2 className="text-base font-bold">Skills Profile (1–5 Scale)</h2>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Visual overview of your self-assessed technical and soft skills.
                </p>
              </div>

              <div className="mt-4 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                    <PolarGrid stroke="#cbd5e1" />
                    <PolarAngleAxis
                      dataKey="skill"
                      tick={{ fontSize: 11, fill: '#334e68', fontWeight: 500 }}
                    />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 5]}
                      tick={{ fontSize: 10, fill: '#64748b' }}
                    />
                    <Radar
                      name="Proficiency"
                      dataKey="score"
                      stroke="#4f46e5"
                      fill="#6366f1"
                      fillOpacity={0.28}
                    />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Recommended Careers Section */}
        {recommendationResult && (
          <section className="card-surface p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2 text-navy-900">
                  <Sparkles className="h-5 w-5 text-indigo-600" />
                  <h2 className="text-lg font-bold">Top Recommended Careers</h2>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {showingSamplePreview && !hasSavedAssessment
                    ? 'Sample Demonstration Matches — complete your assessment to personalize.'
                    : 'Ranked by our transparent rule-based alignment engine.'}
                </p>
              </div>
              <Link
                to="/recommendations"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
              >
                <span>Open Full Recommendation Report</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {recommendationResult.topRecommendations.slice(0, 3).map((rec) => (
                <div
                  key={rec.careerId}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-indigo-600">
                        {rec.category}
                      </span>
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                        {rec.matchScore}% Match
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-navy-900">{rec.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {rec.reasons[0]}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-slate-200/80 pt-3">
                    <Link
                      to={`/careers/${rec.careerId}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 hover:text-indigo-600"
                    >
                      <span>View Career Roadmap</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
