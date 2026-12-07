'use server'

import { redirect } from 'next/navigation'
import { endOwnerSession, startOwnerSession } from '@/lib/appointments/owner'

export async function signIn(_previous: { error: string }, formData: FormData): Promise<{ error: string }> {
  const password = formData.get('password')
  if (typeof password !== 'string' || !password || password.length > 256) {
    return { error: 'Enter the owner password.' }
  }

  const error = await startOwnerSession(password)
  if (error) return { error }
  redirect('/owner')
}

export async function signOut() {
  await endOwnerSession()
  redirect('/owner')
}
