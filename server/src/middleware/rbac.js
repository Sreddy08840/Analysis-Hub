const User = require('../models/User')

function requireUser({ jwtSecret }) {
  const { requireAuth } = require('./auth')
  const auth = requireAuth(jwtSecret)

  return async (req, res, next) => {
    auth(req, res, async (err) => {
      if (err) return next(err)
      try {
        const user = await User.findById(req.auth?.userId).select('_id name email role isActive')
        if (!user) return res.status(401).json({ message: 'Invalid session' })
        if (!user.isActive) return res.status(403).json({ message: 'Account is disabled' })
        req.user = user
        return next()
      } catch (e) {
        return next(e)
      }
    })
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' })
    if (req.user.role !== role) return res.status(403).json({ message: 'Forbidden' })
    return next()
  }
}

module.exports = { requireUser, requireRole }

