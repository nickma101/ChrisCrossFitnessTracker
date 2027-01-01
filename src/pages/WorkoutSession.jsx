import { useMemo, useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import Button from '../components/Button.jsx'
import { useActiveWorkout } from '../context/ActiveWorkoutContext.jsx'
import { useAppData } from '../context/AppDataContext.jsx'
import { usePlans } from '../context/TrainingPlansContext.jsx'
import { INTENSITIES, splitVariant, needsVariant, hasDistance } from '../data/exercises.js'
import VariantPicker from '../components/VariantPicker.jsx'
import ExercisePicker from '../components/ExercisePicker.jsx'
import { blankStrengthEntry, blankEntry, loggedCount, commitEntries } from '../lib/workoutDraft.js'
import { lastLoggedFor } from '../lib/stats.js'
import styles from './WorkoutSession.module.css'

const LAST_DATE = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' })

function formatSet(s) {
  if (s.weight == null) return `${s.reps} reps`
  return `${s.weight} kg${s.reps != null ? ` × ${s.reps}` : ''}`
}

// Build the "last time" hint from a lastLoggedFor() result: the date plus the
// last three sets (strength) or the effort (cardio), each as its own line.
function lastHint(last) {
  if (!last) return null
  const when = LAST_DATE.format(new Date(last.performedAt))
  if (last.type === 'cardio') {
    const bits = []
    if (last.minutes != null) bits.push(`${last.minutes} min`)
    if (last.distance != null) bits.push(`${last.distance} km`)
    return { when, lines: [bits.join(' · ')] }
  }
  // The last three sets of the most recent session, oldest of the three first.
  return { when, lines: last.sets.slice(-3).map(formatSet) }
}

export default function WorkoutSession() {
  const navigate = useNavigate()
  const { active, patchWorkout, discardWorkout } = useActiveWorkout()
  const { logSession, sessions } = useAppData()
  const { getPlan, updatePlan } = usePlans()
  const [saving, setSaving] = useState(false)

  const logged = useMemo(() => (active ? loggedCount(active.log) : 0), [active])

  // No active workout (e.g. reopening the app on the session URL): go straight
  // to the Workout tab instead of showing a dead-end "nothing here" screen.
  if (!active) return <Navigate to="/workout" replace />

  const setLog = (fn) => patchWorkout((a) => ({ ...a, log: fn(a.log) }))
  const setName = (name) => patchWorkout((a) => ({ ...a, name }))

  // Changing the base exercise rebuilds the entry (new type/targets).
  const changeBase = (id, base) =>
    setLog((log) => log.map((e) => (e.id === id ? { ...blankEntry(base), id } : e)))
  // Picking a variant only renames the entry, keeping logged sets/notes.
  const renameEntry = (id, name) =>
    setLog((log) => log.map((e) => (e.id === id ? { ...e, name } : e)))
  const removeEntry = (id) => setLog((log) => log.filter((e) => e.id !== id))
  const addExercise = () => setLog((log) => [...log, blankStrengthEntry('')])

  // strength helpers
  const updateSet = (id, i, field, val) =>
    setLog((log) =>
      log.map((e) =>
        e.id === id
          ? { ...e, sets: e.sets.map((s, j) => (j === i ? { ...s, [field]: val } : s)) }
          : e,
      ),
    )
  const toggleSet = (id, i) =>
    setLog((log) =>
      log.map((e) =>
        e.id === id
          ? { ...e, sets: e.sets.map((s, j) => (j === i ? { ...s, logged: !s.logged } : s)) }
          : e,
      ),
    )
  const addSet = (id) =>
    setLog((log) =>
      log.map((e) =>
        e.id === id ? { ...e, sets: [...e.sets, { reps: '', weight: '', logged: false }] } : e,
      ),
    )
  const removeSet = (id, i) =>
    setLog((log) =>
      log.map((e) => (e.id === id ? { ...e, sets: e.sets.filter((_, j) => j !== i) } : e)),
    )
  // Copy the most recent filled set and add it already logged — no re-typing.
  const repeatLastSet = (id) =>
    setLog((log) =>
      log.map((e) => {
        if (e.id !== id) return e
        const source =
          [...e.sets].reverse().find((s) => s.reps !== '' || s.weight !== '') ||
          e.sets[e.sets.length - 1]
        if (!source) return e
        return {
          ...e,
          sets: [...e.sets, { reps: source.reps, weight: source.weight, logged: true }],
        }
      }),
    )

  // cardio helpers
  const updateCardio = (id, field, val) =>
    setLog((log) => log.map((e) => (e.id === id ? { ...e, [field]: val } : e)))
  const toggleCardio = (id) =>
    setLog((log) => log.map((e) => (e.id === id ? { ...e, logged: !e.logged } : e)))

  const updateNotes = (id, val) =>
    setLog((log) => log.map((e) => (e.id === id ? { ...e, notes: val } : e)))

  // Push any edited notes back onto the source plan's matching exercises.
  const syncNotesToPlan = async () => {
    if (!active.planId) return
    const plan = getPlan(active.planId)
    if (!plan) return
    let changed = false
    const exercises = plan.exercises.map((ex) => {
      const entry = active.log.find((e) => e.id === ex.id)
      if (!entry) return ex
      const newNotes = (entry.notes ?? '').trim()
      if (newNotes === (ex.notes ?? '')) return ex
      changed = true
      return { ...ex, notes: newNotes }
    })
    if (changed) {
      await updatePlan(plan.id, { name: plan.name, exercises, schedule: plan.schedule })
    }
  }

  const finish = async () => {
    // Require a variant choice for any exercise being logged that has variants.
    const unmet = active.log.some((e) => {
      const willCommit =
        e.type === 'cardio' ? e.logged && e.minutes !== '' : e.sets.some((s) => s.logged)
      return willCommit && needsVariant(e.name) && !e.variantOptional
    })
    if (unmet) {
      window.alert('Pick a type for each exercise (e.g. Bar / Free weights / Machine) before finishing.')
      return
    }
    setSaving(true)
    const entries = commitEntries(active.log)
    try {
      await logSession({
        planId: active.planId,
        planName: (active.name || '').trim() || 'Workout',
        entries,
        performedAt: Date.now(),
      })
    } catch {
      setSaving(false)
      return
    }
    // Best-effort: the workout is already saved even if the plan sync fails.
    try {
      await syncNotesToPlan()
    } catch {
      // ignore
    }
    discardWorkout()
    navigate('/history')
  }

  const discard = () => {
    if (window.confirm('Discard this workout? Logged sets will be lost.')) {
      discardWorkout()
      navigate('/workout')
    }
  }

  return (
    <div>
      <PageHeader icon="🏋️" title="Workout" subtitle="Log each set as you complete it" />

      <label className={styles.nameField}>
        <span className={styles.nameLabel}>Workout name</span>
        <input
          className={styles.nameInput}
          type="text"
          value={active.name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Push Day"
        />
      </label>

      <div className={styles.exercises}>
        {active.log.map((entry) => {
          const base = splitVariant(entry.name).base
          const last = entry.name ? lastHint(lastLoggedFor(sessions, entry.name)) : null
          return (
          <div key={entry.id} className={styles.exercise}>
            <div className={styles.exHead}>
              <ExercisePicker value={base} onChange={(b) => changeBase(entry.id, b)} />
              {entry.type === 'cardio'
                ? entry.targetMinutes && (
                    <span className={styles.target}>{entry.targetMinutes} min</span>
                  )
                : (entry.targetSets || entry.targetReps) && (
                    <span className={styles.target}>
                      {entry.targetSets ?? '–'} × {entry.targetReps ?? '–'}
                    </span>
                  )}
              <button
                type="button"
                className={styles.removeEx}
                onClick={() => removeEntry(entry.id)}
                aria-label="Remove exercise from this workout"
                title="Remove from this workout only"
              >
                ✕
              </button>
            </div>

            <VariantPicker name={entry.name} onChange={(full) => renameEntry(entry.id, full)} />

            {last && (
              <div className={styles.lastTime}>
                <span className={styles.lastTimeLabel}>Last time · {last.when}</span>
                <div className={styles.lastSets}>
                  {last.lines.map((line, i) => (
                    <span key={i} className={styles.lastSet}>
                      {last.lines.length > 1 && (
                        <span className={styles.lastSetNum}>{i + 1}</span>
                      )}
                      {line}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {entry.type === 'cardio' ? (
              <div className={styles.cardio}>
                <div className={styles.cardioFields}>
                  <label className={styles.cardioField}>
                    <span className={styles.smallLabel}>Minutes</span>
                    <input
                      className={styles.input}
                      type="number"
                      inputMode="numeric"
                      placeholder="20"
                      value={entry.minutes}
                      readOnly={entry.logged}
                      onChange={(e) => updateCardio(entry.id, 'minutes', e.target.value)}
                    />
                  </label>
                  {hasDistance(entry.name) && (
                    <label className={styles.cardioField}>
                      <span className={styles.smallLabel}>Distance (km)</span>
                      <input
                        className={styles.input}
                        type="text"
                        inputMode="decimal"
                        placeholder="5"
                        value={entry.distance ?? ''}
                        readOnly={entry.logged}
                        onChange={(e) => updateCardio(entry.id, 'distance', e.target.value)}
                      />
                    </label>
                  )}
                </div>
                <div className={styles.cardioField}>
                  <span className={styles.smallLabel}>Intensity</span>
                  <div className={styles.intensity}>
                    {INTENSITIES.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        disabled={entry.logged}
                        className={`${styles.intBtn} ${entry.intensity === lvl ? styles.intOn : ''}`.trim()}
                        onClick={() => updateCardio(entry.id, 'intensity', lvl)}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  className={`${styles.logWide} ${entry.logged ? styles.logOn : ''}`.trim()}
                  onClick={() => toggleCardio(entry.id)}
                >
                  {entry.logged ? '✓ Logged' : 'Log warm-up'}
                </button>
              </div>
            ) : (
              <>
                <div className={styles.setHeaderRow}>
                  <span className={styles.setCol}>Set</span>
                  <span className={styles.inputCol}>Reps</span>
                  <span className={styles.inputCol}>Weight</span>
                  <span className={styles.logCol} />
                </div>
                {entry.sets.map((set, i) => (
                  <div
                    key={i}
                    className={`${styles.setRow} ${set.logged ? styles.setLogged : ''}`.trim()}
                  >
                    <span className={styles.setCol}>{i + 1}</span>
                    <input
                      className={styles.input}
                      type="number"
                      inputMode="numeric"
                      placeholder={entry.targetReps ? String(entry.targetReps) : 'reps'}
                      value={set.reps}
                      readOnly={set.logged}
                      onChange={(e) => updateSet(entry.id, i, 'reps', e.target.value)}
                    />
                    <input
                      className={styles.input}
                      type="text"
                      inputMode="decimal"
                      placeholder="kg"
                      value={set.weight}
                      readOnly={set.logged}
                      onChange={(e) => updateSet(entry.id, i, 'weight', e.target.value)}
                    />
                    <button
                      type="button"
                      className={`${styles.logBtn} ${set.logged ? styles.logOn : ''}`.trim()}
                      onClick={() => toggleSet(entry.id, i)}
                    >
                      {set.logged ? '✓' : 'Log'}
                    </button>
                    <button
                      type="button"
                      className={styles.removeSet}
                      onClick={() => removeSet(entry.id, i)}
                      aria-label="Remove set"
                      disabled={entry.sets.length === 1}
                    >
                      ✕
                    </button>
                  </div>
                ))}
                <div className={styles.setBtns}>
                  <button type="button" className={styles.addSet} onClick={() => addSet(entry.id)}>
                    ＋ Add set
                  </button>
                  <button
                    type="button"
                    className={styles.addSet}
                    onClick={() => repeatLastSet(entry.id)}
                  >
                    ⟳ Repeat last
                  </button>
                </div>
              </>
            )}

            <textarea
              className={styles.notes}
              rows="2"
              placeholder="Notes…"
              value={entry.notes ?? ''}
              onChange={(e) => updateNotes(entry.id, e.target.value)}
            />
          </div>
          )
        })}
      </div>

      <Button variant="secondary" className={styles.addExercise} onClick={addExercise}>
        ＋ Add exercise
      </Button>

      <div className={styles.footer}>
        <button type="button" className={styles.discard} onClick={discard}>
          Discard
        </button>
        <span className={styles.countHint}>
          {logged} {logged === 1 ? 'item' : 'items'} logged
        </span>
        <Button onClick={finish} disabled={saving || logged === 0}>
          {saving ? 'Saving…' : 'Finish'}
        </Button>
      </div>
    </div>
  )
}
