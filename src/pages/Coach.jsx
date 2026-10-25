import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { isSupabaseConfigured } from '../lib/supabase.js'
import { listProfiles } from '../lib/coach.js'
import { useAuth } from '../context/AuthContext.jsx'
import styles from './Coach.module.css'

export default function Coach() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [profiles, setProfiles] = useState([])
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let active = true
    listProfiles()
      .then((ps) => active && (setProfiles(ps), setLoading(false)))
      .catch((e) => active && (setError(e.message), setLoading(false)))
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    const list = profiles.filter((p) => p.id !== user?.id)
    const t = q.trim().toLowerCase()
    return t ? list.filter((p) => p.label.toLowerCase().includes(t)) : list
  }, [profiles, q, user])

  if (!isSupabaseConfigured) {
    return (
      <div>
        <PageHeader icon="🧑‍🏫" title="Coach" subtitle="Manage your athletes" />
        <EmptyState
          icon="🔌"
          message="Coaching needs the connected Supabase backend — it isn't available in developer mode."
        />
      </div>
    )
  }

  return (
    <div>
      <PageHeader icon="🧑‍🏫" title="Coach" subtitle="Select an athlete to coach" />

      <input
        className={styles.search}
        type="search"
        placeholder="Search by username or email…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      {loading ? (
        <p className={styles.loading}>Loading athletes…</p>
      ) : error ? (
        <p className={styles.error}>{error}</p>
      ) : filtered.length === 0 ? (
        <EmptyState icon="🔍" message="No athletes found." />
      ) : (
        <div className={styles.list}>
          {filtered.map((p) => (
            <button
              key={p.id}
              type="button"
              className={styles.card}
              onClick={() => navigate(`/coach/${p.id}`, { state: { label: p.label } })}
            >
              <span className={styles.avatar} aria-hidden="true">
                {(p.label[0] || '?').toUpperCase()}
              </span>
              <span className={styles.info}>
                <span className={styles.name}>{p.label}</span>
                {p.username && p.email && <span className={styles.sub}>{p.email}</span>}
              </span>
              <span className={styles.chevron} aria-hidden="true">
                ›
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
