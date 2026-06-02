function notFound(req, res) {
  return res.status(404).json({ message: 'Not found' })
}

function errorHandler(err, req, res, next) {
  if (err?.name === 'ZodError') {
    const first = err.issues?.[0]?.message
    return res.status(400).json({
      message: first || 'Validation error',
      issues: err.issues,
    })
  }

  const status = typeof err?.status === 'number' ? err.status : 500
  const message = err?.message || 'Internal server error'
  const requestId = req.headers['x-request-id']
  if (status >= 500) console.error({ requestId, err })
  return res.status(status).json({ message, requestId })
}

module.exports = { notFound, errorHandler }

