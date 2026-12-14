import { CAREERS_DATA } from '../data/careersData'
import { SKILL_DEFINITIONS } from '../data/assessmentOptions'

const SKILL_LABEL_MAP = Object.fromEntries(
  SKILL_DEFINITIONS.map((s) => [s.key, s.label])
)

/**
 * Computes transparent rule-based career alignment scores.
 * Modular interface designed to be swapped with a Python / Scikit-learn API later.
 */
export function computeRuleBasedRecommendations(assessment) {
  const {
    personalInfo = {},
    academicInfo = {},
    interests = {},
    skills = {},
    personality = {},
  } = assessment || {}

  const strongSubjects = (academicInfo.strongSubjects || []).map((s) =>
    s.toLowerCase()
  )
  const listedSubjects = (academicInfo.subjects || []).map((s) =>
    s.toLowerCase()
  )
  const academicPercent = Number(academicInfo.percentage) || 75

  const selectedInterests = [
    ...(interests.selected || []),
    ...(interests.custom || []),
  ].map((item) => item.toLowerCase())

  const scored = CAREERS_DATA.map((career) => {
    const profile = career.matchingProfile || {}

    // 1. Academic Alignment (0 - 25 points)
    const targetSubjects = (profile.subjects || []).map((s) => s.toLowerCase())
    const matchedStrongSubjects = targetSubjects.filter((subj) =>
      strongSubjects.includes(subj)
    )
    const matchedListedSubjects = targetSubjects.filter(
      (subj) => listedSubjects.includes(subj) && !strongSubjects.includes(subj)
    )

    const subjectCoverage =
      targetSubjects.length > 0
        ? (matchedStrongSubjects.length * 1.0 + matchedListedSubjects.length * 0.45) /
          Math.min(targetSubjects.length, 3)
        : 0.4
    const normalizedSubjectScore = Math.min(subjectCoverage, 1) * 20
    const marksBonus = Math.min(Math.max((academicPercent - 50) / 50, 0), 1) * 5
    const academicScore = normalizedSubjectScore + marksBonus

    // 2. Interests & Hobbies Alignment (0 - 30 points)
    const targetInterests = (profile.interests || []).map((i) => i.toLowerCase())
    const matchedInterests = targetInterests.filter((interest) =>
      selectedInterests.some(
        (sel) => sel === interest || sel.includes(interest) || interest.includes(sel)
      )
    )
    const interestRatio =
      targetInterests.length > 0
        ? Math.min(matchedInterests.length / Math.min(targetInterests.length, 3), 1)
        : 0.3
    const interestScore = interestRatio * 30

    // 3. Skills Alignment (0 - 25 points)
    const weights = profile.skillWeights || {}
    let weightedSkillSum = 0
    let totalWeight = 0
    const strengths = []
    const improvements = []

    Object.entries(weights).forEach(([skillKey, weight]) => {
      const rating = Number(skills[skillKey]) || 3
      weightedSkillSum += (rating / 5) * weight
      totalWeight += weight

      const label = SKILL_LABEL_MAP[skillKey] || skillKey
      if (rating >= 4) {
        strengths.push(`${label} (${rating}/5)`)
      } else if (rating <= 3) {
        improvements.push(`${label} (currently ${rating}/5)`)
      }
    })

    const skillRatio = totalWeight > 0 ? weightedSkillSum / totalWeight : 0.6
    const skillScore = skillRatio * 25

    // 4. Personality & Work Preferences Alignment (0 - 20 points)
    let personalityMatches = 0
    const personalityReasons = []

    if (
      personality.workEnvironment &&
      (profile.workEnvironments || []).includes(personality.workEnvironment)
    ) {
      personalityMatches += 1
      personalityReasons.push('Matches your preferred working environment')
    }
    if (
      personality.taskPreference &&
      (personality.taskPreference === profile.taskPreference ||
        profile.taskPreference === 'hybrid' ||
        personality.taskPreference === 'hybrid')
    ) {
      personalityMatches += 1
      personalityReasons.push('Aligns with your analytical vs. creative task preference')
    }
    if (
      personality.learningStyle &&
      (personality.learningStyle === profile.learningStyle ||
        personality.learningStyle === 'balanced' ||
        profile.learningStyle === 'balanced')
    ) {
      personalityMatches += 1
    }
    if (
      personality.preferredActivity &&
      personality.preferredActivity === profile.preferredActivity
    ) {
      personalityMatches += 1.25
      personalityReasons.push('Fits your preferred daily work activities')
    }
    if (
      personality.collaborationStyle &&
      (personality.collaborationStyle === profile.collaborationStyle ||
        personality.collaborationStyle === 'balanced' ||
        profile.collaborationStyle === 'balanced')
    ) {
      personalityMatches += 0.75
    }

    const personalityScore = Math.min(personalityMatches / 4.25, 1) * 20

    const rawTotal = Math.round(
      academicScore + interestScore + skillScore + personalityScore
    )
    const matchScore = Math.max(42, Math.min(rawTotal, 96))

    const reasons = []
    if (matchedStrongSubjects.length > 0) {
      reasons.push(
        `Strong academic affinity in ${matchedStrongSubjects
          .map(capitalizeWords)
          .join(', ')}`
      )
    }
    if (matchedInterests.length > 0) {
      reasons.push(
        `Connects directly with your interests in ${matchedInterests
          .map(capitalizeWords)
          .slice(0, 3)
          .join(', ')}`
      )
    }
    if (strengths.length > 0) {
      reasons.push(`Leverages your rated strengths in ${strengths.slice(0, 2).join(' and ')}`)
    }
    if (personalityReasons.length > 0) {
      reasons.push(personalityReasons[0])
    }
    if (reasons.length === 0) {
      reasons.push('Balanced secondary match across your overall profile attributes')
    }

    const level = personalInfo.educationLevel || 'Current Academic Stage'
    const nextSteps = [
      `Explore core foundations for ${career.title} aligned with your ${level} stage.`,
      career.qualifications?.[0] || career.educationalRequirements,
      improvements.length > 0
        ? `Prioritize building ${improvements[0].split(' (')[0]} through guided projects or clubs.`
        : `Build a small portfolio project or shadowing experience related to ${career.title}.`,
    ]

    return {
      careerId: career.id,
      title: career.title,
      category: career.category,
      shortDescription: career.shortDescription,
      matchScore,
      matchTier:
        matchScore >= 80
          ? 'Strong Alignment'
          : matchScore >= 65
          ? 'Good Fit'
          : 'Emerging Option',
      reasons,
      studentStrengths:
        strengths.length > 0
          ? strengths
          : ['Balanced foundational skill profile'],
      skillsToImprove:
        improvements.length > 0
          ? improvements
          : career.requiredSkills.slice(0, 2),
      educationalRequirements: career.educationalRequirements,
      nextSteps,
      breakdown: {
        academics: Math.round((academicScore / 25) * 100),
        interests: Math.round((interestScore / 30) * 100),
        skills: Math.round((skillScore / 25) * 100),
        personality: Math.round((personalityScore / 20) * 100),
      },
    }
  })

  scored.sort((a, b) => b.matchScore - a.matchScore)

  return {
    engineVersion: 'rule-based-prototype-v1',
    engineLabel: 'Transparent Rule-Based Prototype Engine',
    generatedAt: new Date().toISOString(),
    topRecommendations: scored.slice(0, 6),
    allScoredCount: scored.length,
  }
}

/**
 * Future ML integration seam:
 * If VITE_ML_API_URL is configured later (e.g. a Python Scikit-learn FastAPI service),
 * requests can be dispatched there with automatic fallback to the rule-based prototype.
 */
export async function generateCareerRecommendations(assessment) {
  const mlEndpoint = import.meta.env.VITE_ML_API_URL?.trim()

  if (mlEndpoint) {
    try {
      const response = await fetch(`${mlEndpoint.replace(/\/$/, '')}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(assessment),
      })
      if (response.ok) {
        const data = await response.json()
        if (Array.isArray(data?.topRecommendations)) {
          return {
            ...data,
            engineLabel: data.engineLabel || 'External ML Prediction API',
          }
        }
      }
    } catch {
      // Gracefully fall back to transparent rule-based prototype engine
    }
  }

  return computeRuleBasedRecommendations(assessment)
}

function capitalizeWords(str) {
  return str.replace(/\b\w/g, (char) => char.toUpperCase())
}

export const SAMPLE_DEMO_ASSESSMENT = {
  personalInfo: {
    name: 'Aarav Mehta (Sample Student)',
    age: 19,
    educationLevel: 'Undergraduate (Bachelor’s)',
    currentStream: 'Computer Science / IT',
  },
  academicInfo: {
    subjects: ['Mathematics', 'Computer Science', 'Physics', 'Economics'],
    percentage: 86,
    strongSubjects: ['Computer Science', 'Mathematics'],
  },
  interests: {
    selected: [
      'Coding',
      'Artificial Intelligence',
      'Graphic design',
      'Entrepreneurship',
      'Problem-solving',
      'Photography',
    ],
    custom: ['Hackathons'],
  },
  skills: {
    technical: 4,
    communication: 3,
    creativity: 4,
    problemSolving: 5,
    leadership: 3,
    teamwork: 4,
    criticalThinking: 4,
  },
  personality: {
    workEnvironment: 'tech_lab',
    collaborationStyle: 'balanced',
    taskPreference: 'hybrid',
    learningStyle: 'practical',
    riskPreference: 'moderate',
    preferredActivity: 'building',
  },
}
