import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import Button from './Button.jsx'
import styles from './RequireUsername.module.css'

// Shown after the user clicks the password-reset link in their email. Once a
// new password is set, the recovery flag clears and the app renders normally.
export default function PasswordRecoveryGate({ children }) {
  const { recovery, updatePassword } = useAuth()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!recovery) return children

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setBusy(true)
    const { error: err } = await updatePassword(password)
    setBusy(false)
    if (err) setError(err.message)
    // On success, `recovery` flips to false and the app renders.
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.brand}>
        <span className={styles.mark}>✕</span>
        <span className={styles.brandName}>ChrisCross</span>
      </div>
      <h1 className={styles.title}>Set a new password</h1>
      <p className={styles.subtitle}>Choose a new password for your account.</p>

      <form className={styles.form} onSubmit={submit}>
        <input
          className={styles.input}
          type="password"
          autoComplete="new-password"
          minLength={6}
          placeholder="New password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
        />
        <input
          className={styles.input}
          type="password"
          autoComplete="new-password"
          minLength={6}
          placeholder="Confirm password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        {error && <p className={styles.error}>{error}</p>}
        <Button type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Update password'}
        </Button>
      </form>
    </div>
  )
}
