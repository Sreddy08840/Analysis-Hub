const cors = require('cors')
const express = require('express')
const helmet = require('helmet')
const morgan = require('morgan')
const cookieParser = require('cookie-parser')
const compression = require('compression')
const rateLimit = require('express-rate-limit')
const { makeApiRouter } = require('./routes')
const { errorHandler, notFound } = require('./middleware/error')

function createApp({
  clientOrigin,
  jwtSecret,
  jwtExpiresIn,
  groqApiKey,
  groqModel,
  logFormat = 'dev',
  rateLimitWindowMs = 15 * 60 * 1000,
  rateLimitMax = 0,
}) {
  const app = express()

  app.set('trust proxy', 1)
  app.use(morgan(logFormat))
  app.use(helmet())
  app.use(compression())
  if (rateLimitMax && rateLimitMax > 0) {
    app.use(
      rateLimit({
        windowMs: rateLimitWindowMs,
        limit: rateLimitMax,
        standardHeaders: 'draft-7',
        legacyHeaders: false,
      }),
    )
  }
  app.use(
    cors({
      origin: clientOrigin?.split(',').map((s) => s.trim()),
      credentials: true,
    }),
  )
  app.use(express.json({ limit: '1mb' }))
  app.use(cookieParser())

  app.get('/', (req, res) => res.status(200).json({ name: 'Analysis Hub API' }))
  app.use('/api', makeApiRouter({ jwtSecret, jwtExpiresIn, groqApiKey, groqModel }))

  app.use(notFound)
  app.use(errorHandler)

  return app
}

module.exports = { createApp }

