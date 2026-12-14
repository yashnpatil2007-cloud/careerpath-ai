import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bot,
  Loader2,
  LogIn,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  User,
  UserPlus,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { fetchLatestAssessment } from '../services/studentService'
import { computeRuleBasedRecommendations } from '../services/recommendationEngine'
import {
  checkChatBackendHealth,
  isChatApiConfigured,
  sendCareerChatMessage,
} from '../services/chatService'
import StatusAlert from './StatusAlert'

const STARTER_PROMPTS = [
  'Which skills should I focus on over the next 3 months?',
  'Compare my top 2 matched career paths for me.',
  'How do my hobbies and interests fit into a real career?',
  'What degree or certifications should I look into next?',
]

export function openCareerChatbot(initialPrompt = '') {
  window.dispatchEvent(
    new CustomEvent('careerpath:open-chat', {
      detail: { prompt: initialPrompt },
    })
  )
}

function renderInlineBold(text) {
  const parts = String(text || '').split(/(\*\*.*?\*\*)/g)
  return parts.map((part, pIdx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={pIdx} className="font-semibold text-navy-900">
          {part.slice(2, -2)}
        </strong>
      )
    }
    return <span key={pIdx}>{part}</span>
  })
}

function FormattedMessage({ text }) {
  const lines = String(text || '').split('\n')
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim()
        if (!trimmed) return <div key={idx} className="h-1" />
        const bulletMatch = trimmed.match(/^[-*•]\s+(.*)$/)
        if (bulletMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
              <p className="flex-1">{renderInlineBold(bulletMatch[1])}</p>
            </div>
          )
        }
        return <p key={idx}>{renderInlineBold(trimmed)}</p>
      })}
    </div>
  )
}

export default function CareerChatbot() {
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [backendStatus, setBackendStatus] = useState(null)
  const [studentContext, setStudentContext] = useState({ hasAssessment: false })

  const scrollRef = useRef(null)
  const prevAuthRef = useRef(isAuthenticated)

  useEffect(() => {
    if (!prevAuthRef.current && isAuthenticated) {
      setMessages((prev) =>
        prev.some((m) => m.requiresAuth) ? [] : prev
      )
      setErrorMsg('')
    }
    prevAuthRef.current = isAuthenticated
  }, [isAuthenticated])

  useEffect(() => {
    const onOpenChat = (event) => {
      setIsOpen(true)
      const prompt = event?.detail?.prompt
      if (prompt) {
        setInput(prompt)
      }
    }
    window.addEventListener('careerpath:open-chat', onOpenChat)
    return () => window.removeEventListener('careerpath:open-chat', onOpenChat)
  }, [])

  useEffect(() => {
    if (!isOpen) return

    let active = true
    async function syncContextAndHealth() {
      const health = await checkChatBackendHealth()
      if (active) setBackendStatus(health)

      if (!isAuthenticated) {
        if (active) setStudentContext({ hasAssessment: false })
        return
      }

      try {
        const { data } = await fetchLatestAssessment(user?.id ?? null)
        if (!active) return
        if (data) {
          const normalized = {
            personalInfo: data.personal_info || {},
            academicInfo: data.academic_info || {},
            interests: data.interests || {},
            skills: data.skills || {},
            personality: data.personality || {},
          }
          const rec = computeRuleBasedRecommendations(normalized)
          setStudentContext({
            hasAssessment: true,
            ...normalized,
            topMatches: rec.topRecommendations,
          })
        } else {
          setStudentContext({ hasAssessment: false })
        }
      } catch {
        if (active) setStudentContext({ hasAssessment: false })
      }
    }

    syncContextAndHealth()
    return () => {
      active = false
    }
  }, [isOpen, isAuthenticated, user])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, sending, isOpen])

  const handleSend = async (customText) => {
    const text = (typeof customText === 'string' ? customText : input).trim()
    if (!text || sending) return

    setErrorMsg('')
    const nextHistory = [...messages, { role: 'user', content: text }]
    if (typeof customText !== 'string') setInput('')

    if (!isAuthenticated) {
      setMessages([
        ...nextHistory,
        {
          role: 'assistant',
          requiresAuth: true,
          content:
            'Please **create your profile and log in first** so I can give you proper career guidance.\n\n- Click **Create Profile** below to register your student account\n- Or click **Login** if you already have an account (or to enter Demo Mode)\n\nOnce you are logged in, come back here and I will be ready to help!',
        },
      ])
      return
    }

    setMessages(nextHistory)
    setSending(true)

    try {
      const result = await sendCareerChatMessage({
        messages: nextHistory,
        studentContext,
      })
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: result.reply },
      ])
    } catch (err) {
      setErrorMsg(err.message || 'Unable to get a response right now.')
    } finally {
      setSending(false)
    }
  }

  const handleRetry = async () => {
    if (sending || messages.length === 0) return
    setErrorMsg('')
    setSending(true)
    try {
      const result = await sendCareerChatMessage({
        messages,
        studentContext,
      })
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: result.reply },
      ])
    } catch (err) {
      setErrorMsg(err.message || 'Unable to get a response right now.')
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      {/* Floating Launcher */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open CareerPath AI Counselor"
          className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2.5 rounded-full bg-navy-900 px-4 py-3 text-sm font-semibold text-white shadow-elevated ring-1 ring-white/15 transition-all hover:bg-navy-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600">
            <Sparkles className="h-3.5 w-3.5 text-white" />
          </span>
          <span>Ask AI Counselor</span>
        </button>
      )}

      {/* Chat Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="CareerPath AI Counselor Chat"
          className="fixed bottom-0 right-0 z-50 flex h-[85vh] w-full flex-col overflow-hidden border border-slate-200 bg-white shadow-elevated sm:bottom-5 sm:right-5 sm:h-[600px] sm:max-w-md sm:rounded-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 bg-navy-900 px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-sm font-bold leading-tight">
                  CareerPath AI Counselor
                </h2>
                <p className="text-[11px] text-indigo-200">
                  {!isAuthenticated
                    ? 'Please create a profile & log in to chat'
                    : studentContext.hasAssessment
                    ? `Personalized • Top match: ${
                        studentContext.topMatches?.[0]?.title || 'Ready'
                      }`
                    : 'Ready • Take assessment for personalized advice'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMessages([])
                    setErrorMsg('')
                  }}
                  title="Clear conversation"
                  aria-label="Clear conversation"
                  className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-navy-800 hover:text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close AI Counselor"
                className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-navy-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Backend Configuration Notice */}
          {(!isChatApiConfigured ||
            (backendStatus && !backendStatus.reachable) ||
            (backendStatus && backendStatus.reachable && !backendStatus.aiConfigured)) && (
            <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
              {!isChatApiConfigured ? (
                <span>
                  <strong>Backend not connected:</strong> Set{' '}
                  <code className="font-mono">VITE_CHAT_API_URL</code> to your Render backend
                  URL to enable live AI responses.
                </span>
              ) : !backendStatus?.reachable ? (
                <span>
                  <strong>Backend unreachable:</strong> Could not reach{' '}
                  <code className="font-mono">VITE_CHAT_API_URL/health</code>. (Render free
                  instances may take ~30s to wake up.)
                </span>
              ) : (
                <span>
                  <strong>AI key missing on backend:</strong> Set{' '}
                  <code className="font-mono">GEMINI_API_KEY</code> on your Render service to
                  activate Gemini responses.
                </span>
              )}
            </div>
          )}

          {/* Message Feed */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-4 overflow-y-auto bg-slate-50/70 p-4"
          >
            {messages.length === 0 && (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-subtle">
                  <div className="flex items-center gap-2 text-navy-900">
                    <MessageSquare className="h-4 w-4 text-indigo-600" />
                    <p className="text-sm font-bold">How can I guide you today?</p>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {!isAuthenticated
                      ? 'Please create your student profile and log in first to unlock personalized AI career counseling. Send a message below to get started.'
                      : studentContext.hasAssessment
                      ? 'I have your saved assessment profile (subjects, hobbies, skills, and career matches). Ask me anything about career roadmaps, skill gaps, or college choices.'
                      : 'Ask about any career field, stream choice, or skill roadmap. Complete the 5-step assessment for personalized advice.'}
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Suggested Questions
                  </p>
                  <div className="flex flex-col gap-2">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => handleSend(prompt)}
                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-navy-900"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user'
              return (
                <div
                  key={idx}
                  className={`flex items-start gap-2.5 ${
                    isUser ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                      isUser
                        ? 'bg-navy-900 text-white'
                        : 'bg-indigo-100 text-indigo-700'
                    }`}
                  >
                    {isUser ? (
                      <User className="h-3.5 w-3.5" />
                    ) : (
                      <Bot className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 ${
                      isUser
                        ? 'bg-navy-900 text-white'
                        : 'border border-slate-200 bg-white text-slate-800 shadow-subtle'
                    }`}
                  >
                    {isUser ? (
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                    ) : (
                      <div>
                        <FormattedMessage text={msg.content} />
                        {msg.requiresAuth && (
                          <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                            <button
                              type="button"
                              onClick={() => {
                                setIsOpen(false)
                                navigate('/register')
                              }}
                              className="btn-primary px-3 py-1.5 text-xs"
                            >
                              <UserPlus className="h-3.5 w-3.5" />
                              <span>Create Profile</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setIsOpen(false)
                                navigate('/login')
                              }}
                              className="btn-secondary px-3 py-1.5 text-xs"
                            >
                              <LogIn className="h-3.5 w-3.5" />
                              <span>Login</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}

            {sending && (
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                  <Bot className="h-3.5 w-3.5" />
                </div>
                <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-600 shadow-subtle">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-600" />
                  <span>Thinking...</span>
                </div>
              </div>
            )}

            {errorMsg && (
              <StatusAlert variant="error" title="AI Counselor Error">
                <p>{errorMsg}</p>
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleRetry}
                    disabled={sending}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-2.5 py-1 text-xs font-semibold text-red-800 hover:bg-red-50"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Retry</span>
                  </button>
                )}
              </StatusAlert>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
            className="border-t border-slate-200 bg-white p-3"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about careers, skills, or degrees..."
                aria-label="Ask AI Career Counselor"
                disabled={sending}
                className="input-field py-2 text-sm"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="btn-primary shrink-0 px-3.5 py-2"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}
