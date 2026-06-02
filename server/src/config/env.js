const REQUIRED = ['MONGO_URI', 'JWT_SECRET']

function readEnv(name, fallback) {
  const v = process.env[name]
  return v == null || v === '' ? fallback : v
}

function requireEnv(name) {
  const v = readEnv(name)
  if (!v) throw new Error(`Missing required env var: ${name}`)
  return v
}

function loadEnv() {
  const nodeEnv = readEnv('NODE_ENV', 'development')

  const env = {
    nodeEnv,
    port: Number(readEnv('PORT', '4000')),
    mongoUri: requireEnv('MONGO_URI'),
    jwtSecret: requireEnv('JWT_SECRET'),
    jwtExpiresIn: readEnv('JWT_EXPIRES_IN', '7d'),
    clientOrigin: readEnv('CLIENT_ORIGIN', 'http://localhost:5173'),
    logFormat: readEnv('LOG_FORMAT', nodeEnv === 'production' ? 'combined' : 'dev'),
    rateLimitWindowMs: Number(readEnv('RATE_LIMIT_WINDOW_MS', '900000')), // 15m
    rateLimitMax: Number(readEnv('RATE_LIMIT_MAX', nodeEnv === 'production' ? '300' : '0')), // 0 disables
    groqApiKey: readEnv('GROQ_API_KEY', ''),
    groqModel: readEnv('GROQ_MODEL', 'llama-3.3-70b-versatile'),
  }

  for (const k of REQUIRED) requireEnv(k)
  return env
}

module.exports = { loadEnv }

