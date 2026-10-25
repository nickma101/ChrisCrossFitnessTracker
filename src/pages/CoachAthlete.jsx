import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Button from '../components/Button.jsx'
import ScheduleBadge from '../components/ScheduleBadge.jsx'
import StatsPanel from '../components/StatsPanel.jsx'
import { isSupabaseConfigured } from '../lib/supabase.js'
import { getProfile, getAthletePlans, getAthleteSessions } from '../lib/coach.js'
import styles from './CoachAthlete.module.css'

function formatDate(ms) {
  return new Date(ms).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

function ReadonlyPlan({ plan }) {
  const count = plan.exercises?.length ?? 0
  return (
    <div className={styles.plan}>
      <div className={styles.planTop}>
        <h3 className={styles.planName}>{plan.name}</h3>
        <span className={styles.planCount}>
          {count} {count === 1 ? 'exercise' : 'exercises'}
        </span>
      </div>
      {count > 0 && (
        <p className={styles.planPreview}>
          {plan.exercises.map((e) => e.name).join(' · ')}
        </p>
      )}
      <ScheduleBadge schedule={plan.schedule} />
    </div>
  )
}

export default function CoachAthlete() {
  const { athleteId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [label, setLabel] = useState(location.state?.label || '')
  const [plans, setPlans] = useState([])
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }
    let active = true
    Promise.all([
      location.state?.label ? Promise.resolve(null) : getProfile(athleteId),
      getAthletePlans(athleteId),
      getAthleteSessions(athleteId),
    ])
      .then(([profile, pls, ses]) => {
        if (!active) return
        if (profile) setLabel(profile.label)
        setPlans(pls)
        setSessions(ses)
        setLoading(false)
      })
      .catch((e) => active && (setError(e.message), setLoading(false)))
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [athleteId])

  const recent = useMemo(() => sessions.slice(0, 5), [sessions])

  if (loading) {
    return (
      <div>
        <PageHeader icon="🧑‍🏫" title={label || 'Athlete'} />
        <p className={styles.loading}>Loading…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        <PageHeader icon="🧑‍🏫" title={label || 'Athlete'} />
        <EmptyState
          icon="⚠️"
          message={error}
          action={<Button onClick={() => navigate('/coach')}>Back to Coach</Button>}
        />
      </div>
    )
  }

  return (
    <div>
      <PageHeader icon="🧑‍🏫" title={label || 'Athlete'} subtitle="Plans, history and progress" />

      <h2 className={styles.sectionTitle}>Assigned plans</h2>
      {plans.length === 0 ? (
        <EmptyState icon="🧩" message="No plans yet. Create one below." />
      ) : (
        <div className={styles.list}>
          {plans.map((plan) => (
            <ReadonlyPlan key={plan.id} plan={plan} />
          ))}
        </div>
      )}

      <Button
        className={styles.createBtn}
        onClick={() => navigate(`/coach/${athleteId}/new`, { state: { label } })}
      >
        ＋ Create training plan
      </Button>

      <h2 className={styles.sectionTitle}>Progress</h2>
      {sessions.length === 0 ? (
        <EmptyState icon="📊" message="No workouts logged yet." />
      ) : (
        <div className={styles.statsWrap}>
          <StatsPanel sessions={sessions} />
        </div>
      )}

      <h2 className={styles.sectionTitle}>Recent workouts</h2>
      {recent.length === 0 ? (
        <EmptyState icon="🗓️" message="No workouts logged yet." />
      ) : (
        <div className={styles.list}>
          {recent.map((s) => {
            const setCount = (s.entries ?? []).reduce(
              (n, e) => n + (e.sets?.length ?? 0),
              0,
            )
            return (
              <div key={s.id} className={styles.workoutRow}>
                <div className={styles.workoutInfo}>
                  <h3 className={styles.workoutName}>{s.planName || 'Workout'}</h3>
                  <p className={styles.workoutMeta}>
                    {formatDate(s.performedAt)} · {setCount}{' '}
                    {setCount === 1 ? 'set' : 'sets'}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
