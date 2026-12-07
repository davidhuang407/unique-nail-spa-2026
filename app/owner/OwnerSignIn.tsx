'use client'

import { useActionState } from 'react'
import { signIn } from './actions'
import styles from '../book/booking.module.css'

export default function OwnerSignIn() {
  const [state, submit, pending] = useActionState(signIn, { error: '' })

  return (
    <form className={styles.panel} action={submit}>
      <fieldset className={styles.fields} disabled={pending}>
        <label className={styles.field}>
          Owner password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {state.error && <p className={styles.error} role="alert">{state.error}</p>}
        <button className="button button-primary" type="submit">{pending ? 'Signing in…' : 'Sign in'}</button>
      </fieldset>
    </form>
  )
}
