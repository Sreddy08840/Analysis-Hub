const { z } = require('zod')

const email = z.string().email('Invalid email address')
const password = z.string().min(8, 'Password must be at least 8 characters').max(128)

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(80),
  email,
  password,
})

const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
})

const updateProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(80),
})

module.exports = { registerSchema, loginSchema, updateProfileSchema }
