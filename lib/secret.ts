export const COOKIE_NAME = 'bj_session'

export function getSecretKey() {
  const secret = process.env.AUTH_SECRET?.trim()
  if (secret && secret.length >= 16) return new TextEncoder().encode(secret)
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Set AUTH_SECRET to a random string of at least 16 characters.')
  }
  return new TextEncoder().encode('dev-only-brooklyn-joes-secret')
}
