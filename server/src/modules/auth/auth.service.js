const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../../models/User')

const USER_PUBLIC_FIELDS = '_id name email role isActive createdAt updatedAt'

function toPublicUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

function signToken({ userId, jwtSecret, expiresIn }) {
  return jwt.sign({}, jwtSecret, { subject: String(userId), expiresIn })
}

async function registerUser({ name, email, password, jwtSecret, expiresIn }) {
  const normalizedEmail = email.trim().toLowerCase()
  const existing = await User.findOne({ email: normalizedEmail })
  if (existing) {
    const err = new Error('Email is already registered')
    err.status = 409
    throw err
  }

  const passwordHash = await bcrypt.hash(password, 12)
  const user = await User.create({ name: name.trim(), email: normalizedEmail, passwordHash })

  return {
    token: signToken({ userId: user._id, jwtSecret, expiresIn }),
    user: toPublicUser(user),
  }
}

async function loginUser({ email, password, jwtSecret, expiresIn }) {
  const normalizedEmail = email.trim().toLowerCase()
  const user = await User.findOne({ email: normalizedEmail })
  if (!user) {
    const err = new Error('Invalid email or password')
    err.status = 401
    throw err
  }

  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) {
    const err = new Error('Invalid email or password')
    err.status = 401
    throw err
  }

  if (!user.isActive) {
    const err = new Error('Account is disabled')
    err.status = 403
    throw err
  }

  return {
    token: signToken({ userId: user._id, jwtSecret, expiresIn }),
    user: toPublicUser(user),
  }
}

async function getMe(userId) {
  const user = await User.findById(userId).select(USER_PUBLIC_FIELDS)
  if (!user) {
    const err = new Error('User not found')
    err.status = 404
    throw err
  }
  return { user: toPublicUser(user) }
}

async function updateProfile(userId, { name }) {
  const user = await User.findByIdAndUpdate(
    userId,
    { name: name.trim() },
    { new: true, runValidators: true },
  ).select(USER_PUBLIC_FIELDS)

  if (!user) {
    const err = new Error('User not found')
    err.status = 404
    throw err
  }

  return { user: toPublicUser(user) }
}

module.exports = { registerUser, loginUser, getMe, updateProfile, toPublicUser }
