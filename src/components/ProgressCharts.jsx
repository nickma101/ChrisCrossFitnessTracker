import { useMemo, useState } from 'react'
import LineChart from './charts/LineChart.jsx'
import Heatmap from './charts/Heatmap.jsx'
import FocusBars from './charts/FocusBars.jsx'
import {
  strengthExercises,
  exerciseSeries,
  personalRecords,
  frequencyGrid,
  focusByWeek,
} from '../lib/progress.js'
import styles from './ProgressCharts.module.css'

const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })

export default function ProgressCharts({ sessions }) {
  const exercises = useMemo(() => strengthExercises(sessions), [sessions])
  const [selected, setSelected] = useState('')
  const [metric, setMetric] = useState('weight') // 'weight' | 'e1rm'

  const current = selected || exercises[0] || ''
  const series = useMemo(() => exerciseSeries(sessions, current), [sessions, current])
  const points = useMemo(
    () => series.map((p) => ({ t: p.t, value: metric === 'e1rm' ? p.e1rm : p.weight })),
    [series, metric],
  )

  const prs = useMemo(() => personalRecords(sessions), [sessions])
  const grid = useMemo(() => frequencyGrid(sessions, 26), [sessions])
  const focus = useMemo(() => focusByWeek(sessions, 8), [sessions])

  return (
    <div className={styles.grid}>
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <h3 className={styles.cardTitle}>Strength progression</h3>
          <div className={styles.toggle}>
            <button
              type="button"
              className={metric === 'weight' ? styles.toggleOn : ''}
              onClick={() => setMetric('weight')}
            >
              Top set
            </button>
            <button
              type="button"
              className={metric === 'e1rm' ? styles.toggleOn : ''}
              onClick={() => setMetric('e1rm')}
            >
              Est. 1RM
            </button>
          </div>
        </div>
        {exercises.length === 0 ? (
          <p className={styles.muted}>Log some weighted sets to see progression.</p>
        ) : (
          <>
            <select
              className={styles.select}
              value={current}
              onChange={(e) => setSelected(e.target.value)}
              aria-label="Exercise"
            >
              {exercises.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            <LineChart points={points} unit=" kg" />
          </>
        )}
      </section>

      <section className={styles.card}>
        <h3 className={styles.cardTitle}>Personal records</h3>
        {prs.length === 0 ? (
          <p className={styles.muted}>No weighted lifts logged yet.</p>
        ) : (
          <ul className={styles.prList}>
            {prs.map((r) => (
              <li key={r.name} className={styles.prRow}>
                <span className={styles.prName}>
                  {r.name}
                  {r.isRecent && <span className={styles.prBadge}>PR</span>}
                </span>
                <span className={styles.prValue}>
                  {r.weight} kg{r.reps != null ? ` × ${r.reps}` : ''}
                  <span className={styles.prDate}>{fmtDate(r.t)}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={styles.card}>
        <h3 className={styles.cardTitle}>Workout frequency</h3>
        <p className={styles.muted}>Last 26 weeks</p>
        <Heatmap data={grid} />
      </section>

      <section className={styles.card}>
        <h3 className={styles.cardTitle}>Training focus by week</h3>
        <FocusBars weeks={focus} />
      </section>
    </div>
  )
}
