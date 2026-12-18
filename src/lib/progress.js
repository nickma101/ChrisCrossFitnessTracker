import { splitVariant, exerciseCategory, CATEGORIES } from '../data/exercises.js'

// Pure helpers that turn logged sessions into series for the progress charts.
// Strength exercises are collapsed to their base name so variants merge.

const DAY = 86400000

export function startOfWeek(ms) {
  const d = new Date(ms)
  const day = (d.getDay() + 6) % 7 // 0 = Monday
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - day)
  return d.getTime()
}

// Epley estimated one-rep max. Falls back to the raw weight when reps are
// missing or 1.
export function estimate1RM(weight, reps) {
  if (weight == null) return null
  if (reps == null || reps <= 1) return weight
  return weight * (1 + reps / 30)
}

// The heaviest weighted set of a session's entries for one base exercise.
function topSetForBase(session, base) {
  let top = null
  for (const e of session.entries ?? []) {
    if (splitVariant(e.exerciseName).base !== base) continue
    for (const s of e.sets ?? []) {
      if (s.weight != null && (top == null || s.weight > top.weight)) {
        top = { weight: s.weight, reps: s.reps ?? null }
      }
    }
  }
  return top
}

// Base exercises that have at least one logged weight, sorted alphabetically.
export function strengthExercises(sessions) {
  const set = new Set()
  for (const s of sessions ?? []) {
    for (const e of s.entries ?? []) {
      if (e.type === 'cardio') continue
      const hasWeight = (e.sets ?? []).some((x) => x.weight != null)
      if (hasWeight) set.add(splitVariant(e.exerciseName).base)
    }
  }
  return [...set].filter(Boolean).sort((a, b) => a.localeCompare(b))
}

// Progression for one base exercise: one point per session (oldest → newest),
// using that session's heaviest set.
export function exerciseSeries(sessions, base) {
  if (!base) return []
  const points = []
  for (const s of sessions ?? []) {
    const top = topSetForBase(s, base)
    if (!top) continue
    points.push({
      t: s.performedAt,
      weight: top.weight,
      reps: top.reps,
      e1rm: Math.round(estimate1RM(top.weight, top.reps)),
    })
  }
  return points.sort((a, b) => a.t - b.t)
}

// A compact numeric trend for a base exercise: top-set weights for strength,
// or distance (falling back to minutes) for cardio.
export function sparklineSeries(sessions, base) {
  if (!base) return []
  if (exerciseCategory(base) === 'Cardio') {
    const pts = []
    for (const s of sessions ?? []) {
      for (const e of s.entries ?? []) {
        if (splitVariant(e.exerciseName).base !== base) continue
        const v = e.distance ?? e.minutes
        if (v != null) pts.push({ t: s.performedAt, v })
      }
    }
    return pts.sort((a, b) => a.t - b.t).map((p) => p.v)
  }
  return exerciseSeries(sessions, base).map((p) => p.weight)
}

// All-time best weight per base exercise (with the reps and date it happened),
// heaviest first. `isRecent` marks PRs set within the last 30 days.
export function personalRecords(sessions, now = Date.now()) {
  const best = new Map()
  for (const s of sessions ?? []) {
    for (const e of s.entries ?? []) {
      if (e.type === 'cardio') continue
      const base = splitVariant(e.exerciseName).base
      if (!base) continue
      for (const st of e.sets ?? []) {
        if (st.weight == null) continue
        const cur = best.get(base)
        if (!cur || st.weight > cur.weight) {
          best.set(base, { name: base, weight: st.weight, reps: st.reps ?? null, t: s.performedAt })
        }
      }
    }
  }
  return [...best.values()]
    .map((r) => ({ ...r, isRecent: now - r.t <= 30 * DAY }))
    .sort((a, b) => b.weight - a.weight)
}

// Workout-day counts for a Monday-aligned grid of the last `weeks` weeks,
// ending with the current week. Returns 7 * weeks cells (column-major by week,
// row = weekday) plus month labels per column.
export function frequencyGrid(sessions, weeks = 26, now = Date.now()) {
  const thisMonday = startOfWeek(now)
  const start = thisMonday - (weeks - 1) * 7 * DAY
  const counts = new Map()
  for (const s of sessions ?? []) {
    const d = new Date(s.performedAt)
    d.setHours(0, 0, 0, 0)
    const key = d.getTime()
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  const columns = []
  const monthLabels = []
  let lastMonth = -1
  for (let w = 0; w < weeks; w++) {
    const colStart = start + w * 7 * DAY
    const days = []
    for (let d = 0; d < 7; d++) {
      const t = colStart + d * DAY
      days.push({ t, count: t <= now ? counts.get(t) ?? 0 : null })
    }
    const m = new Date(colStart).getMonth()
    monthLabels.push(m !== lastMonth ? new Date(colStart).toLocaleDateString(undefined, { month: 'short' }) : '')
    lastMonth = m
    columns.push(days)
  }
  return { columns, monthLabels }
}

// Per-week counts of logged exercises by focus category, for the last `weeks`
// weeks (oldest → newest).
export function focusByWeek(sessions, weeks = 8, now = Date.now()) {
  const thisMonday = startOfWeek(now)
  const out = []
  for (let i = weeks - 1; i >= 0; i--) {
    const wkStart = thisMonday - i * 7 * DAY
    const wkEnd = wkStart + 7 * DAY
    const counts = Object.fromEntries(CATEGORIES.map((c) => [c, 0]))
    let total = 0
    for (const s of sessions ?? []) {
      if (s.performedAt < wkStart || s.performedAt >= wkEnd) continue
      for (const e of s.entries ?? []) {
        const cat = exerciseCategory(e.exerciseName)
        if (cat) {
          counts[cat] += 1
          total += 1
        }
      }
    }
    out.push({
      start: wkStart,
      label: new Date(wkStart).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      counts,
      total,
    })
  }
  return out
}

// Shared category colours (work in light and dark).
export const CATEGORY_COLORS = {
  'Upper body': '#60a5fa',
  'Lower body': '#34d399',
  Core: '#fbbf24',
  Cardio: '#f472b6',
}
