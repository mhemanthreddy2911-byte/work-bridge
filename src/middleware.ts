import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PUBLIC_ROUTES = ['/', '/login', '/register', '/verify-otp']
const AUTH_ROUTES = ['/login', '/register', '/verify-otp']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get('wb_token')?.value

  const isPublic = PUBLIC_ROUTES.includes(pathname) || pathname.startsWith('/api/')
  const isAuthPage = AUTH_ROUTES.includes(pathname)

  if (!token && !isPublic) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (token && isAuthPage) {
    return NextResponse.redirect(new URL('/home', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|uploads).*)'],
}
