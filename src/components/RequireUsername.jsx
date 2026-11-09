import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import Button from './Button.jsx'
import styles from './RequireUsername.module.css'

// Everyone needs a unique username. Email sign-ups set it at sign-up; this gate
// catches users who don't have one yet (e.g. Google sign-ins) and makes them
// choose one before using the app.
export default function RequireUsername({ children }) {
  const { isConfigured, profile, profileLoading, updateUsername } = useAuth()
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Dev mode has no profiles; a user who already has a username passes through.
  // (profile === null means no row loaded — don't lock them out.)
  const needsUsername = isConfigured && profile && !profile.username

  if (!isConfigured) return children
  if (profileLoading) {
    return (
      <div className={styles.splash}>
        <span className={styles.mark}>✕</span>
      </div>
    )
  }
  if (!needsUsername) return children

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const uname = name.trim()
    if (!/^[a-zA-Z0-9_.-]{3,20}$/.test(uname)) {
      setError('Username must be 3–20 characters (letters, numbers, . _ -).')
      return
    }
    setBusy(true)
    const { error: err } = await updateUsername(uname)
    setBusy(false)
    if (err) setError(err.message || 'Could not set username.')
    // On success the profile refetches, this gate passes, and the app renders.
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.brand}>
        <span className={styles.mark}>✕</span>
        <span className={styles.brandName}>ChrisCross</span>
      </div>
      <h1 className={styles.title}>Choose a username</h1>
      <p className={styles.subtitle}>
        Pick a unique username — it's how coaches and the app identify you.
      </p>

      <form className={styles.form} onSubmit={submit}>
        <input
          className={styles.input}
          type="text"
          autoComplete="username"
          placeholder="e.g. chris_c"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
        {error && <p className={styles.error}>{error}</p>}
        <Button type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Continue'}
        </Button>
      </form>
    </div>
  )
}
