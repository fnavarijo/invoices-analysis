'use server'
import { timingSafeEqual } from 'crypto'
import { redirect } from 'next/navigation'
import { createSession, deleteSession } from '@/lib/session'
// session.ts is server-only (Node.js); jwt.ts is Edge-compatible

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a)
  const bb = Buffer.from(b)
  if (ab.length !== bb.length) return false
  return timingSafeEqual(ab, bb)
}

export async function login(
  _prevState: { error: string } | undefined,
  formData: FormData
): Promise<{ error: string }> {
  const username = formData.get('username') as string
  const password = formData.get('password') as string

  const expectedUser = process.env.AUTH_USERNAME ?? 'admin'
  const expectedPass = process.env.AUTH_PASSWORD ?? 'admin123'

  if (!safeEqual(username ?? '', expectedUser) || !safeEqual(password ?? '', expectedPass)) {
    return { error: 'Invalid credentials' }
  }

  await createSession(username)
  redirect('/dashboard')
}

export async function logout(): Promise<void> {
  await deleteSession()
  redirect('/login')
}
