const { loginSchema, registerSchema, updateProfileSchema } = require('./auth.validation')
const { loginUser, registerUser, getMe, updateProfile } = require('./auth.service')

function makeAuthController({ jwtSecret, jwtExpiresIn }) {
  return {
    register: async (req, res, next) => {
      try {
        const data = registerSchema.parse(req.body)
        const result = await registerUser({ ...data, jwtSecret, expiresIn: jwtExpiresIn })
        return res.status(201).json(result)
      } catch (err) {
        return next(err)
      }
    },
    login: async (req, res, next) => {
      try {
        const data = loginSchema.parse(req.body)
        const result = await loginUser({ ...data, jwtSecret, expiresIn: jwtExpiresIn })
        return res.status(200).json(result)
      } catch (err) {
        return next(err)
      }
    },
    logout: async (req, res) => {
      return res.status(200).json({ message: 'Logged out successfully' })
    },
    me: async (req, res, next) => {
      try {
        const userId = req.auth?.userId
        const result = await getMe(userId)
        return res.status(200).json(result)
      } catch (err) {
        return next(err)
      }
    },
    updateProfile: async (req, res, next) => {
      try {
        const data = updateProfileSchema.parse(req.body)
        const userId = req.auth?.userId
        const result = await updateProfile(userId, data)
        return res.status(200).json(result)
      } catch (err) {
        return next(err)
      }
    },
  }
}

module.exports = { makeAuthController }
