async function groqChat({
  apiKey,
  model,
  system,
  user,
  temperature = 0.2,
}) {
  if (!apiKey) {
    const err = new Error('Missing GROQ_API_KEY')
    err.status = 500
    throw err
  }

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      response_format: { type: 'json_object' },
    }),
  })

  const json = await res.json().catch(() => null)
  if (!res.ok) {
    const msg = json?.error?.message || json?.message || res.statusText || 'Groq request failed'
    const err = new Error(msg)
    err.status = 502
    throw err
  }

  const content = json?.choices?.[0]?.message?.content
  if (!content) {
    const err = new Error('Empty Groq response')
    err.status = 502
    throw err
  }

  let parsed
  try {
    parsed = JSON.parse(content)
  } catch {
    const err = new Error('Groq returned non-JSON content')
    err.status = 502
    throw err
  }

  return { parsed, raw: json }
}

module.exports = { groqChat }

