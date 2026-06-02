require('dotenv').config()
const { createApp } = require('./app')
const { connectDb } = require('./config/db')
const { loadEnv } = require('./config/env')

async function main() {
  const env = loadEnv()
  await connectDb(env.mongoUri)

  const app = createApp({
    clientOrigin: env.clientOrigin,
    jwtSecret: env.jwtSecret,
    jwtExpiresIn: env.jwtExpiresIn,
    groqApiKey: env.groqApiKey,
    groqModel: env.groqModel,
    logFormat: env.logFormat,
    rateLimitWindowMs: env.rateLimitWindowMs,
    rateLimitMax: env.rateLimitMax,
  })

  app.listen(env.port, () => {
    console.log(`API listening on http://localhost:${env.port}`)
  })
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

process.on('SIGTERM', () => process.exit(0))

