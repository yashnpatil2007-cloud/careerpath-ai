import 'dotenv/config'
import express from 'express'
import cors from 'cors'

const app = express()
const PORT = Number(process.env.PORT) || 5000
const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim() || ''
const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite'
const rawModel = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL
const GEMINI_MODEL =
  rawModel === 'gemini-2.5-flash' ? DEFAULT_GEMINI_MODEL : rawModel

const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0) {
        return callback(null, true)
      }
      if (allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
        return callback(null, true)
      }
      return callback(new Error('Not allowed by CORS'))
    },
  })
)

app.use(express.json({ limit: '1mb' }))

function buildSystemInstruction(studentContext) {
  const basePrompt = [
    'You are CareerPath AI Counselor, a supportive, practical, and honest academic & career guidance advisor for students.',
    'Help students explore careers across technology, healthcare, business, arts/design, science, government/public service, finance, media, and education/sports.',
    'Always honor non-academic hobbies (sports, creative arts, leadership, volunteering, gaming, coding) alongside academic subjects.',
    'Keep answers clear, structured with short bullet points, actionable next steps, and realistic educational requirements.',
    'Never invent fake job guarantees or fake statistics. If the student has not completed their assessment yet, still give helpful general guidance and gently suggest completing the 5-step assessment for personalized alignment.',
  ].join(' ')

  if (!studentContext || !studentContext.hasAssessment) {
    return `${basePrompt}\n\nStudent Context: The student has not submitted an assessment yet.`
  }

  const { personalInfo, academicInfo, interests, skills, personality, topMatches } =
    studentContext

  const summary = {
    personalInfo,
    academicInfo,
    interests: [
      ...(interests?.selected || []),
      ...(interests?.custom || []),
    ],
    skills,
    personality,
    topRuleBasedMatches: (topMatches || []).slice(0, 4).map((m) => ({
      title: m.title,
      category: m.category,
      matchScore: m.matchScore,
      reasons: m.reasons,
      skillsToImprove: m.skillsToImprove,
    })),
  }

  return `${basePrompt}\n\nStudent Assessment Profile (use this to personalize your guidance):\n${JSON.stringify(summary, null, 2)}`
}

app.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'careerpath-ai-backend',
    endpoints: ['/health', '/api/chat'],
  })
})

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'careerpath-ai-backend',
    aiConfigured: Boolean(GEMINI_API_KEY),
    model: GEMINI_API_KEY ? GEMINI_MODEL : null,
  })
})

app.post('/api/chat', async (req, res) => {
  const { messages, studentContext } = req.body || {}

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({
      error: 'Request must include a non-empty messages array.',
    })
  }

  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your-gemini-api-key') {
    return res.status(503).json({
      code: 'AI_NOT_CONFIGURED',
      error:
        'GEMINI_API_KEY is not configured on the backend server. Add your Google Gemini API key in Render Environment Variables to enable live AI career counseling.',
    })
  }

  const recentMessages = messages.slice(-12)
  const contents = recentMessages.map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(msg.content || '').slice(0, 4000) }],
  }))

  const systemInstructionText = buildSystemInstruction(studentContext)
  const candidateModels = Array.from(
    new Set([GEMINI_MODEL, 'gemini-3.5-flash', GEMINI_MODEL])
  )

  try {
    let lastStatus = 502
    let lastErrorMsg = 'Gemini API request failed.'

    for (let i = 0; i < candidateModels.length; i += 1) {
      const targetModel = candidateModels[i]
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        targetModel
      )}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`

      const apiRes = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstructionText }],
          },
          contents,
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 900,
          },
        }),
      })

      const data = await apiRes.json().catch(() => ({}))

      if (apiRes.ok) {
        const reply =
          data?.candidates?.[0]?.content?.parts
            ?.map((part) => part.text || '')
            .join('')
            .trim() || ''

        if (reply) {
          return res.json({
            reply,
            model: targetModel,
          })
        }
        lastStatus = 502
        lastErrorMsg = 'The AI provider returned an empty response. Please try rephrasing.'
        break
      }

      lastStatus = apiRes.status
      lastErrorMsg = data?.error?.message || 'Gemini API request failed.'

      const isTransient = apiRes.status === 429 || apiRes.status === 503
      if (!isTransient || i === candidateModels.length - 1) {
        break
      }

      // Brief backoff before trying fallback model on high-demand spike
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }

    return res.status(lastStatus >= 400 ? lastStatus : 502).json({
      code: 'AI_PROVIDER_ERROR',
      error: lastErrorMsg,
    })
  } catch (err) {
    return res.status(502).json({
      code: 'AI_NETWORK_ERROR',
      error: err.message || 'Failed to reach the AI provider.',
    })
  }
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`CareerPath AI backend listening on 0.0.0.0:${PORT}`)
})
