import { NextRequest, NextResponse } from 'next/server'
import { decrypt } from '@/lib/jwt'

const protectedRoutes = ['/dashboard']
const publicRoutes = ['/login']

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname
  const isProtected = protectedRoutes.some((r) => path.startsWith(r))
  const isPublic = publicRoutes.includes(path)

  // Use request.cookies (Edge-compatible) instead of next/headers cookies()
  const token = request.cookies.get('session')?.value
  const session = await decrypt(token)

  if (isProtected && !session?.userId) {
    const loginUrl = new URL('/login', request.nextUrl)
    loginUrl.searchParams.set('callbackUrl', path)
    return NextResponse.redirect(loginUrl)
  }

  if (isPublic && session?.userId) {
    return NextResponse.redirect(new URL('/dashboard', request.nextUrl))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api).*)'],
}
