import { jwtVerify } from 'jose'
import { NextResponse, type NextRequest } from 'next/server'
import { COOKIE_NAME, getSecretKey } from '@/lib/secret'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get(COOKIE_NAME)?.value
  let signedIn = false
  if (token) {
    try {
      await jwtVerify(token, getSecretKey())
      signedIn = true
    } catch {
      signedIn = false
    }
  }

  if (pathname === '/login') {
    if (signedIn) return NextResponse.redirect(new URL('/', request.url))
    const response = NextResponse.next()
    if (token && !signedIn) response.cookies.delete(COOKIE_NAME)
    return response
  }

  if (!signedIn) {
    const response = NextResponse.redirect(new URL('/login', request.url))
    if (token) response.cookies.delete(COOKIE_NAME)
    return response
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg|robots.txt|manifest.webmanifest).*)'],
}
