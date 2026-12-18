import styles from './charts.module.css'

const CELL = 12
const GAP = 3
const STEP = CELL + GAP
const PAD_L = 20
const PAD_T = 12
const DOW = ['Mon', '', 'Wed', '', 'Fri', '', '']

const fmtDay = (t) =>
  new Date(t).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })

function cellStyle(count) {
  if (count == null) return { fill: 'transparent', opacity: 0 }
  if (count === 0) return { fill: 'var(--border)', opacity: 0.5 }
  const op = count >= 3 ? 1 : count === 2 ? 0.7 : 0.4
  return { fill: 'var(--accent)', opacity: op }
}

// GitHub-style workout calendar. data from frequencyGrid():
// { columns: [[{t, count}] x7], monthLabels: string[] }.
export default function Heatmap({ data }) {
  const { columns, monthLabels } = data
  if (!columns || columns.length === 0) return <p className={styles.empty}>No data yet.</p>
  const W = PAD_L + columns.length * STEP
  const H = PAD_T + 7 * STEP

  return (
    <svg className={styles.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Workout frequency">
      {DOW.map((d, i) =>
        d ? (
          <text key={i} className={styles.monthLabel} x={0} y={PAD_T + i * STEP + CELL - 2}>
            {d}
          </text>
        ) : null,
      )}
      {columns.map((week, w) => (
        <g key={w}>
          {monthLabels[w] ? (
            <text className={styles.monthLabel} x={PAD_L + w * STEP} y={8}>
              {monthLabels[w]}
            </text>
          ) : null}
          {week.map((day, d) => {
            const st = cellStyle(day.count)
            return (
              <rect
                key={day.t}
                className={styles.heatCell}
                x={PAD_L + w * STEP}
                y={PAD_T + d * STEP}
                width={CELL}
                height={CELL}
                rx={2}
                fill={st.fill}
                fillOpacity={st.opacity}
              >
                {day.count != null && (
                  <title>{`${fmtDay(day.t)}: ${day.count} workout${day.count === 1 ? '' : 's'}`}</title>
                )}
              </rect>
            )
          })}
        </g>
      ))}
    </svg>
  )
}
