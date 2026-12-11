import { NextResponse, type NextRequest } from 'next/server'

const PUBLIC_ROUTES = ['/', '/login', '/register']

// A cheap redirect only. Every API route verifies the token itself.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (!PUBLIC_ROUTES.includes(pathname) && !request.cookies.get('wb_token')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  return NextResponse.next()
}

export const config = { matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'] }
