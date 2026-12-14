import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  Plus,
  Sparkles,
  X,
} from 'lucide-react'
import {
  ACADEMIC_STREAMS,
  ACADEMIC_SUBJECTS,
  EDUCATION_LEVELS,
  INTEREST_CATEGORIES,
  PERSONALITY_QUESTIONS,
  PROFICIENCY_LEVELS,
  SKILL_DEFINITIONS,
} from '../data/assessmentOptions'
import { useAuth } from '../context/AuthContext'
import { generateCareerRecommendations } from '../services/recommendationEngine'
import { fetchLatestAssessment, saveStudentAssessment } from '../services/studentService'
import StatusAlert from '../components/StatusAlert'

const STEPS = [
  { id: 1, title: 'Personal Info' },
  { id: 2, title: 'Academics' },
  { id: 3, title: 'Interests & Hobbies' },
  { id: 4, title: 'Skills' },
  { id: 5, title: 'Personality' },
]

const DEFAULT_FORM = {
  personalInfo: {
    name: '',
    age: '',
    educationLevel: '',
    currentStream: '',
  },
  academicInfo: {
    subjects: [],
    percentage: '',
    strongSubjects: [],
  },
  interests: {
    selected: [],
    custom: [],
  },
  skills: {
    technical: 3,
    communication: 3,
    creativity: 3,
    problemSolving: 3,
    leadership: 3,
    teamwork: 3,
    criticalThinking: 3,
  },
  personality: {
    workEnvironment: '',
    collaborationStyle: '',
    taskPreference: '',
    learningStyle: '',
    riskPreference: '',
    preferredActivity: '',
  },
}

export default function AssessmentPage() {
  const { user, profile, isDemoMode, refreshProfile } = useAuth()
  const navigate = useNavigate()

  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState(DEFAULT_FORM)
  const [customInterestInput, setCustomInterestInput] = useState('')
  const [stepErrors, setStepErrors] = useState({})
  const [loadingInitial, setLoadingInitial] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    let active = true

    async function loadExisting() {
      try {
        const { data } = await fetchLatestAssessment(user?.id ?? null)
        if (!active) return

        if (data) {
          setFormData({
            personalInfo: { ...DEFAULT_FORM.personalInfo, ...(data.personal_info || {}) },
            academicInfo: { ...DEFAULT_FORM.academicInfo, ...(data.academic_info || {}) },
            interests: { ...DEFAULT_FORM.interests, ...(data.interests || {}) },
            skills: { ...DEFAULT_FORM.skills, ...(data.skills || {}) },
            personality: { ...DEFAULT_FORM.personality, ...(data.personality || {}) },
          })
        } else {
          setFormData((prev) => ({
            ...prev,
            personalInfo: {
              ...prev.personalInfo,
              name:
                profile?.full_name ||
                user?.user_metadata?.full_name ||
                prev.personalInfo.name,
              age: profile?.age ? String(profile.age) : prev.personalInfo.age,
              educationLevel:
                profile?.education_level || prev.personalInfo.educationLevel,
              currentStream: profile?.current_stream || prev.personalInfo.currentStream,
            },
          }))
        }
      } catch {
        // Keep default form if initial load fails
      } finally {
        if (active) setLoadingInitial(false)
      }
    }

    loadExisting()
    return () => {
      active = false
    }
  }, [user, profile])

  const validateStep = (step) => {
    const errs = {}

    if (step === 1) {
      const { name, age, educationLevel, currentStream } = formData.personalInfo
      if (!name.trim()) errs.name = 'Please enter your full name.'
      const numAge = Number(age)
      if (!age || Number.isNaN(numAge) || numAge < 12 || numAge > 80) {
        errs.age = 'Please enter a valid age between 12 and 80.'
      }
      if (!educationLevel) errs.educationLevel = 'Please select your education level.'
      if (!currentStream) errs.currentStream = 'Please select your current course or stream.'
    }

    if (step === 2) {
      const { subjects, percentage, strongSubjects } = formData.academicInfo
      if (subjects.length === 0) {
        errs.subjects = 'Please select at least one subject.'
      }
      const pct = Number(percentage)
      if (percentage === '' || Number.isNaN(pct) || pct < 0 || pct > 100) {
        errs.percentage = 'Please enter your academic percentage/marks (0–100).'
      }
      if (strongSubjects.length === 0) {
        errs.strongSubjects = 'Please select at least one strong academic subject.'
      }
    }

    if (step === 3) {
      const total =
        formData.interests.selected.length + formData.interests.custom.length
      if (total < 2) {
        errs.interests = 'Please select or add at least 2 interests or hobbies.'
      }
    }

    if (step === 5) {
      PERSONALITY_QUESTIONS.forEach((q) => {
        if (!formData.personality[q.key]) {
          errs[q.key] = 'Please choose an option.'
        }
      })
    }

    setStepErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleNext = () => {
    if (!validateStep(currentStep)) return
    setStepErrors({})
    setCurrentStep((prev) => Math.min(prev + 1, STEPS.length))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePrevious = () => {
    setStepErrors({})
    setCurrentStep((prev) => Math.max(prev - 1, 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleSubject = (subject) => {
    setFormData((prev) => {
      const exists = prev.academicInfo.subjects.includes(subject)
      const nextSubjects = exists
        ? prev.academicInfo.subjects.filter((s) => s !== subject)
        : [...prev.academicInfo.subjects, subject]
      const nextStrong = prev.academicInfo.strongSubjects.filter((s) =>
        nextSubjects.includes(s)
      )
      return {
        ...prev,
        academicInfo: {
          ...prev.academicInfo,
          subjects: nextSubjects,
          strongSubjects: nextStrong,
        },
      }
    })
  }

  const toggleStrongSubject = (subject) => {
    setFormData((prev) => {
      const exists = prev.academicInfo.strongSubjects.includes(subject)
      const nextStrong = exists
        ? prev.academicInfo.strongSubjects.filter((s) => s !== subject)
        : [...prev.academicInfo.strongSubjects, subject]
      return {
        ...prev,
        academicInfo: { ...prev.academicInfo, strongSubjects: nextStrong },
      }
    })
  }

  const toggleInterest = (item) => {
    setFormData((prev) => {
      const exists = prev.interests.selected.includes(item)
      const next = exists
        ? prev.interests.selected.filter((i) => i !== item)
        : [...prev.interests.selected, item]
      return {
        ...prev,
        interests: { ...prev.interests, selected: next },
      }
    })
  }

  const handleAddCustomInterest = () => {
    const cleaned = customInterestInput.trim()
    if (!cleaned) return
    setFormData((prev) => {
      const allExisting = [
        ...prev.interests.selected,
        ...prev.interests.custom,
      ].map((x) => x.toLowerCase())
      if (allExisting.includes(cleaned.toLowerCase())) return prev
      return {
        ...prev,
        interests: {
          ...prev.interests,
          custom: [...prev.interests.custom, cleaned],
        },
      }
    })
    setCustomInterestInput('')
  }

  const handleRemoveCustomInterest = (item) => {
    setFormData((prev) => ({
      ...prev,
      interests: {
        ...prev.interests,
        custom: prev.interests.custom.filter((i) => i !== item),
      },
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    if (!validateStep(5)) return

    setSubmitting(true)
    try {
      const recommendations = await generateCareerRecommendations(formData)
      const saved = await saveStudentAssessment({
        userId: user?.id ?? null,
        assessment: formData,
        recommendations,
      })
      await refreshProfile()
      navigate('/recommendations', {
        state: {
          assessment: formData,
          recommendations,
          storageSource: saved.source,
          savedAt: saved.data?.completed_at,
        },
      })
    } catch (err) {
      setSubmitError(
        err.message || 'Unable to save assessment. Please check your connection and retry.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loadingInitial) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        <p className="text-sm font-medium text-slate-600">Loading assessment profile...</p>
      </div>
    )
  }

  const progressPercent = Math.round((currentStep / STEPS.length) * 100)

  return (
    <div className="py-10 lg:py-14">
      <div className="container-page max-w-4xl">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Holistic Student Profiling
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
              Student Career Assessment
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Complete all 5 steps so our recommendation engine can evaluate your full profile.
            </p>
          </div>
          <span className="inline-flex items-center rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-900">
            Step {currentStep} of {STEPS.length} ({progressPercent}%)
          </span>
        </div>

        {/* Step Progress Indicator */}
        <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-subtle">
          <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-navy-900 to-indigo-600 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="grid grid-cols-5 gap-2">
            {STEPS.map((step) => {
              const completed = step.id < currentStep
              const active = step.id === currentStep
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => {
                    if (step.id < currentStep) {
                      setStepErrors({})
                      setCurrentStep(step.id)
                    }
                  }}
                  disabled={step.id > currentStep}
                  className={`flex flex-col items-center gap-1.5 rounded-lg p-2 text-center transition-colors ${
                    active
                      ? 'bg-indigo-50 text-indigo-900'
                      : completed
                      ? 'text-emerald-700 hover:bg-slate-50'
                      : 'cursor-not-allowed text-slate-400'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : completed
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {completed ? <Check className="h-3.5 w-3.5" /> : step.id}
                  </span>
                  <span className="hidden text-xs font-semibold sm:block">{step.title}</span>
                </button>
              )
            })}
          </div>
        </div>

        {isDemoMode && (
          <StatusAlert variant="info" className="mt-5">
            Your assessment will be saved locally in this browser (Demo Mode) so you can view
            instant career recommendations.
          </StatusAlert>
        )}

        {submitError && (
          <StatusAlert variant="error" title="Could Not Save Assessment" className="mt-5">
            {submitError}
          </StatusAlert>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-subtle sm:p-8">
          {/* STEP 1: Personal Information */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-navy-900">Step 1: Personal Information</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Tell us about your current academic stage so recommendations match your timeline.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="assess-name" className="label-text">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="assess-name"
                    type="text"
                    value={formData.personalInfo.name}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        personalInfo: { ...prev.personalInfo, name: e.target.value },
                      }))
                    }
                    placeholder="Enter your full name"
                    className="input-field"
                  />
                  {stepErrors.name && (
                    <p className="mt-1 text-xs text-red-600">{stepErrors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="assess-age" className="label-text">
                    Age <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="assess-age"
                    type="number"
                    min={12}
                    max={80}
                    value={formData.personalInfo.age}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        personalInfo: { ...prev.personalInfo, age: e.target.value },
                      }))
                    }
                    placeholder="e.g. 19"
                    className="input-field"
                  />
                  {stepErrors.age && (
                    <p className="mt-1 text-xs text-red-600">{stepErrors.age}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="assess-edu" className="label-text">
                    Education Level <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="assess-edu"
                    value={formData.personalInfo.educationLevel}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        personalInfo: {
                          ...prev.personalInfo,
                          educationLevel: e.target.value,
                        },
                      }))
                    }
                    className="input-field"
                  >
                    <option value="">Select education level</option>
                    {EDUCATION_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                  {stepErrors.educationLevel && (
                    <p className="mt-1 text-xs text-red-600">{stepErrors.educationLevel}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="assess-stream" className="label-text">
                    Current Course or Stream <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="assess-stream"
                    value={formData.personalInfo.currentStream}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        personalInfo: {
                          ...prev.personalInfo,
                          currentStream: e.target.value,
                        },
                      }))
                    }
                    className="input-field"
                  >
                    <option value="">Select current stream</option>
                    {ACADEMIC_STREAMS.map((stream) => (
                      <option key={stream} value={stream}>
                        {stream}
                      </option>
                    ))}
                  </select>
                  {stepErrors.currentStream && (
                    <p className="mt-1 text-xs text-red-600">{stepErrors.currentStream}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Academic Information */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-navy-900">Step 2: Academic Information</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Select your current or recent subjects, overall marks, and strongest areas.
                </p>
              </div>

              <div>
                <label className="label-text">
                  Subjects Studied <span className="text-red-500">*</span>
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {ACADEMIC_SUBJECTS.map((subj) => {
                    const selected = formData.academicInfo.subjects.includes(subj)
                    return (
                      <button
                        key={subj}
                        type="button"
                        onClick={() => toggleSubject(subj)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          selected
                            ? 'bg-navy-900 text-white shadow-sm'
                            : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {subj}
                      </button>
                    )
                  })}
                </div>
                {stepErrors.subjects && (
                  <p className="mt-1.5 text-xs text-red-600">{stepErrors.subjects}</p>
                )}
              </div>

              <div className="max-w-xs">
                <label htmlFor="assess-marks" className="label-text">
                  Academic Marks / Percentage (%) <span className="text-red-500">*</span>
                </label>
                <input
                  id="assess-marks"
                  type="number"
                  min={0}
                  max={100}
                  value={formData.academicInfo.percentage}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      academicInfo: { ...prev.academicInfo, percentage: e.target.value },
                    }))
                  }
                  placeholder="e.g. 84"
                  className="input-field"
                />
                {stepErrors.percentage && (
                  <p className="mt-1 text-xs text-red-600">{stepErrors.percentage}</p>
                )}
              </div>

              <div>
                <label className="label-text">
                  Strong Academic Subjects <span className="text-red-500">*</span>
                </label>
                {formData.academicInfo.subjects.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Select your studied subjects above first, then highlight your strongest ones.
                  </p>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {formData.academicInfo.subjects.map((subj) => {
                      const strong = formData.academicInfo.strongSubjects.includes(subj)
                      return (
                        <button
                          key={subj}
                          type="button"
                          onClick={() => toggleStrongSubject(subj)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                            strong
                              ? 'bg-indigo-600 text-white shadow-sm'
                              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {strong && <CheckCircle2 className="h-3.5 w-3.5" />}
                          <span>{subj}</span>
                        </button>
                      )
                    })}
                  </div>
                )}
                {stepErrors.strongSubjects && (
                  <p className="mt-1.5 text-xs text-red-600">{stepErrors.strongSubjects}</p>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: Interests and Hobbies */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-navy-900">
                  Step 3: Interests and Hobbies
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Select everything you genuinely enjoy—including non-academic hobbies, sports,
                  creative arts, leadership, and technical curiosity.
                </p>
              </div>

              <div className="space-y-5">
                {INTEREST_CATEGORIES.map((category) => (
                  <div
                    key={category.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4"
                  >
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between">
                      <h3 className="text-sm font-bold text-navy-900">{category.label}</h3>
                      <span className="text-xs text-slate-500">{category.description}</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {category.items.map((item) => {
                        const selected = formData.interests.selected.includes(item)
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleInterest(item)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                              selected
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {item}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Add custom interests */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <label htmlFor="custom-interest" className="label-text">
                  Add Custom Interests or Extracurriculars
                </label>
                <div className="flex gap-2">
                  <input
                    id="custom-interest"
                    type="text"
                    value={customInterestInput}
                    onChange={(e) => setCustomInterestInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleAddCustomInterest()
                      }
                    }}
                    placeholder="e.g. Debate club, Chess, UI Prototyping, Astronomy"
                    className="input-field"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomInterest}
                    className="btn-secondary shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add</span>
                  </button>
                </div>

                {formData.interests.custom.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {formData.interests.custom.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-1 text-xs font-semibold text-white"
                      >
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCustomInterest(item)}
                          aria-label={`Remove ${item}`}
                          className="text-slate-300 hover:text-white"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {stepErrors.interests && (
                <p className="text-xs font-medium text-red-600">{stepErrors.interests}</p>
              )}
            </div>
          )}

          {/* STEP 4: Skills Assessment */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-navy-900">Step 4: Skills Assessment</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Rate your current confidence across these 7 core technical and soft skills.
                </p>
              </div>

              <div className="space-y-4">
                {SKILL_DEFINITIONS.map((skill) => {
                  const value = formData.skills[skill.key] || 3
                  return (
                    <div
                      key={skill.key}
                      className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                    >
                      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div>
                          <p className="text-sm font-bold text-navy-900">{skill.label}</p>
                          <p className="text-xs text-slate-500">{skill.description}</p>
                        </div>
                        <span className="inline-flex w-fit rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                          {PROFICIENCY_LEVELS.find((l) => l.value === value)?.label} ({value}/5)
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-5 gap-2">
                        {PROFICIENCY_LEVELS.map((level) => {
                          const active = value === level.value
                          return (
                            <button
                              key={level.value}
                              type="button"
                              onClick={() =>
                                setFormData((prev) => ({
                                  ...prev,
                                  skills: { ...prev.skills, [skill.key]: level.value },
                                }))
                              }
                              className={`rounded-lg border px-2 py-2 text-center transition-colors ${
                                active
                                  ? 'border-navy-900 bg-navy-900 text-white shadow-sm'
                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <div className="text-xs font-bold">{level.value}</div>
                              <div className="hidden text-[10px] opacity-85 sm:block">
                                {level.label}
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* STEP 5: Personality and Preferences */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-navy-900">
                  Step 5: Personality & Work Preferences
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Help us understand how you prefer to work, learn, and solve problems day to day.
                </p>
              </div>

              <div className="space-y-5">
                {PERSONALITY_QUESTIONS.map((question) => (
                  <div
                    key={question.key}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                  >
                    <p className="text-sm font-bold text-navy-900">
                      {question.label} <span className="text-red-500">*</span>
                    </p>
                    <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                      {question.options.map((opt) => {
                        const selected = formData.personality[question.key] === opt.value
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                personality: {
                                  ...prev.personality,
                                  [question.key]: opt.value,
                                },
                              }))
                            }
                            className={`flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                              selected
                                ? 'border-indigo-600 bg-indigo-50 text-indigo-950 font-semibold ring-1 ring-indigo-600'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span>{opt.label}</span>
                            {selected && (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600" />
                            )}
                          </button>
                        )
                      })}
                    </div>
                    {stepErrors[question.key] && (
                      <p className="mt-2 text-xs text-red-600">{stepErrors[question.key]}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Navigation Footer */}
          <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-6">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={currentStep === 1 || submitting}
              className="btn-secondary"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            {currentStep < STEPS.length ? (
              <button type="button" onClick={handleNext} className="btn-primary">
                <span>Next Step</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button type="submit" disabled={submitting} className="btn-accent">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving & Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Save & View Recommendations</span>
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
