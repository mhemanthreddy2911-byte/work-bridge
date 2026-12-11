import { NextResponse } from 'next/server'
import { z } from 'zod'

export class ApiError extends Error {
  constructor(message: string, public status = 400) {
    super(message)
  }
}

export const unauthorized = () => NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

// Only messages written for users are returned; anything unexpected stays in the server log.
export function failure(err: unknown) {
  if (err instanceof ApiError) return NextResponse.json({ error: err.message }, { status: err.status })
  if (err instanceof z.ZodError) {
    const issue = err.issues[0]
    return NextResponse.json({ error: `${issue.path.join('.') || 'input'}: ${issue.message}` }, { status: 400 })
  }
  console.error(err)
  return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
}
