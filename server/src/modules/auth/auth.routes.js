const express = require('express')
const { makeAuthController } = require('./auth.controller')
const { requireAuth } = require('../../middleware/auth')

function makeAuthRouter({ jwtSecret, jwtExpiresIn }) {
  const router = express.Router()
  const ctrl = makeAuthController({ jwtSecret, jwtExpiresIn })
  const auth = requireAuth(jwtSecret)

  router.post('/register', ctrl.register)
  router.post('/login', ctrl.login)
  router.post('/logout', auth, ctrl.logout)
  router.get('/me', auth, ctrl.me)
  router.patch('/profile', auth, ctrl.updateProfile)

  return router
}

module.exports = { makeAuthRouter }
