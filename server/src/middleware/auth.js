const jwt = require('jsonwebtoken')

function requireAuth(jwtSecret) {
  return (req, res, next) => {
    const header = req.headers.authorization || ''
    const [, token] = header.split(' ')

    if (!token) return res.status(401).json({ message: 'Missing authorization token' })

    try {
      const payload = jwt.verify(token, jwtSecret)
      req.auth = { userId: payload.sub }
      return next()
    } catch {
      return res.status(401).json({ message: 'Invalid or expired token' })
    }
  }
}

module.exports = { requireAuth }

