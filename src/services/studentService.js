import { isSupabaseConfigured, supabase } from '../lib/supabaseClient'

const DEMO_ASSESSMENT_KEY = 'careerpath_demo_assessment_v1'
const DEMO_PROFILE_KEY = 'careerpath_demo_profile_v1'

export async function fetchStudentProfile(userId) {
  if (isSupabaseConfigured && supabase && userId) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()

    if (error) {
      throw new Error(error.message)
    }
    return { data, source: 'supabase' }
  }

  const raw = localStorage.getItem(DEMO_PROFILE_KEY)
  return {
    data: raw ? JSON.parse(raw) : null,
    source: 'demo-local',
  }
}

export async function upsertStudentProfile(userId, profilePayload) {
  const payload = {
    full_name: profilePayload.full_name || profilePayload.name || '',
    age: profilePayload.age ? Number(profilePayload.age) : null,
    education_level: profilePayload.education_level || profilePayload.educationLevel || '',
    current_stream: profilePayload.current_stream || profilePayload.currentStream || '',
    updated_at: new Date().toISOString(),
  }

  if (isSupabaseConfigured && supabase && userId) {
    const { data, error } = await supabase
      .from('profiles')
      .upsert({ id: userId, ...payload }, { onConflict: 'id' })
      .select()
      .single()

    if (error) {
      throw new Error(error.message)
    }
    return { data, source: 'supabase' }
  }

  localStorage.setItem(DEMO_PROFILE_KEY, JSON.stringify(payload))
  return { data: payload, source: 'demo-local' }
}

export async function saveStudentAssessment({ userId, assessment, recommendations }) {
  const record = {
    personal_info: assessment.personalInfo,
    academic_info: assessment.academicInfo,
    interests: assessment.interests,
    skills: assessment.skills,
    personality: assessment.personality,
    recommendations: recommendations?.topRecommendations || [],
    engine_version: recommendations?.engineVersion || 'rule-based-prototype-v1',
    completed_at: new Date().toISOString(),
  }

  if (isSupabaseConfigured && supabase && userId) {
    // Also keep student profile synchronized with Step 1 personal details
    await upsertStudentProfile(userId, {
      full_name: assessment.personalInfo?.name,
      age: assessment.personalInfo?.age,
      education_level: assessment.personalInfo?.educationLevel,
      current_stream: assessment.personalInfo?.currentStream,
    })

    const { data, error } = await supabase
      .from('assessments')
      .insert({ user_id: userId, ...record })
      .select()
      .single()

    if (error) {
      throw new Error(error.message)
    }
    return { data, source: 'supabase' }
  }

  // Demo mode: store locally and never claim remote persistence
  const localRecord = {
    id: `demo-${Date.now()}`,
    ...record,
    recommendationMeta: recommendations,
  }
  localStorage.setItem(DEMO_ASSESSMENT_KEY, JSON.stringify(localRecord))
  await upsertStudentProfile(null, {
    full_name: assessment.personalInfo?.name,
    age: assessment.personalInfo?.age,
    education_level: assessment.personalInfo?.educationLevel,
    current_stream: assessment.personalInfo?.currentStream,
  })
  return { data: localRecord, source: 'demo-local' }
}

export async function fetchLatestAssessment(userId) {
  if (isSupabaseConfigured && supabase && userId) {
    const { data, error } = await supabase
      .from('assessments')
      .select('*')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) {
      throw new Error(error.message)
    }
    return { data, source: 'supabase' }
  }

  const raw = localStorage.getItem(DEMO_ASSESSMENT_KEY)
  return {
    data: raw ? JSON.parse(raw) : null,
    source: 'demo-local',
  }
}

export async function fetchAssessmentHistory(userId) {
  if (isSupabaseConfigured && supabase && userId) {
    const { data, error } = await supabase
      .from('assessments')
      .select('*')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false })
      .limit(5)

    if (error) {
      throw new Error(error.message)
    }
    return { data: data || [], source: 'supabase' }
  }

  const raw = localStorage.getItem(DEMO_ASSESSMENT_KEY)
  return {
    data: raw ? [JSON.parse(raw)] : [],
    source: 'demo-local',
  }
}

export function clearDemoAssessment() {
  localStorage.removeItem(DEMO_ASSESSMENT_KEY)
  localStorage.removeItem(DEMO_PROFILE_KEY)
}

export async function submitContactMessage({ name, email, subject, message, userId = null }) {
  if (!isSupabaseConfigured || !supabase) {
    return {
      submitted: false,
      reason: 'not-configured',
      message:
        'Contact message storage is not connected because Supabase environment credentials are not configured in this demo environment.',
    }
  }

  const { error } = await supabase.from('contact_messages').insert({
    user_id: userId,
    name: name.trim(),
    email: email.trim(),
    subject: subject.trim(),
    message: message.trim(),
  })

  if (error) {
    throw new Error(error.message)
  }

  return {
    submitted: true,
    reason: 'supabase',
    message: 'Your message has been saved and received by our team.',
  }
}
