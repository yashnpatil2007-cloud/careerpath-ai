const chatApiBase = import.meta.env.VITE_CHAT_API_URL?.trim().replace(/\/$/, '') || ''

export const isChatApiConfigured = Boolean(chatApiBase)

export async function checkChatBackendHealth() {
  if (!chatApiBase) {
    return {
      reachable: false,
      aiConfigured: false,
      reason: 'VITE_CHAT_API_URL_MISSING',
    }
  }

  try {
    const res = await fetch(`${chatApiBase}/health`)
    if (!res.ok) {
      return { reachable: false, aiConfigured: false, reason: 'UNHEALTHY' }
    }
    const data = await res.json()
    return {
      reachable: true,
      aiConfigured: Boolean(data.aiConfigured),
      model: data.model || null,
    }
  } catch {
    return { reachable: false, aiConfigured: false, reason: 'NETWORK_ERROR' }
  }
}

export async function sendCareerChatMessage({ messages, studentContext }) {
  if (!chatApiBase) {
    throw new Error(
      'AI Counselor backend URL (VITE_CHAT_API_URL) is not configured. Deploy backend/ to Render and set VITE_CHAT_API_URL in Vercel.'
    )
  }

  const res = await fetch(`${chatApiBase}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages,
      studentContext,
    }),
  })

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    throw new Error(
      data?.error || `AI Counselor request failed with status ${res.status}.`
    )
  }

  if (!data?.reply) {
    throw new Error('AI Counselor returned an empty response.')
  }

  return data
}
