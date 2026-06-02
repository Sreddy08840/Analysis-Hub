export type HttpError = {
  status: number
  message: string
  issues?: { path: (string | number)[]; message: string }[]
}

export async function http<T>(
  path: string,
  opts: RequestInit & { token?: string | null } = {},
): Promise<T> {
  const baseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'
  const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`

  const headers = new Headers(opts.headers)
  if (!(opts.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }
  if (opts.token) headers.set('Authorization', `Bearer ${opts.token}`)

  const res = await fetch(url, { ...opts, headers })
  const json = await res.json().catch(() => null)

  if (!res.ok) {
    const message = (json && (json.message as string)) || res.statusText || 'Request failed'
    throw {
      status: res.status,
      message,
      issues: json?.issues,
    } satisfies HttpError
  }

  return json as T
}
