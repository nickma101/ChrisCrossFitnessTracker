import styles from './charts.module.css'

const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

// Simple responsive line chart. points: [{ t, value }] oldest → newest.
export default function LineChart({ points, unit = '' }) {
  if (!points || points.length === 0) {
    return <p className={styles.empty}>No data yet — log this exercise to see progress.</p>
  }

  const W = 320
  const H = 150
  const padL = 34
  const padR = 12
  const padT = 12
  const padB = 24
  const innerW = W - padL - padR
  const innerH = H - padT - padB

  const values = points.map((p) => p.value)
  let min = Math.min(...values)
  let max = Math.max(...values)
  if (min === max) {
    min -= 1
    max += 1
  }

  const n = points.length
  const x = (i) => padL + (n === 1 ? innerW / 2 : (i / (n - 1)) * innerW)
  const y = (v) => padT + innerH - ((v - min) / (max - min)) * innerH

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')
  const area = `${line} L${x(n - 1).toFixed(1)},${(padT + innerH).toFixed(1)} L${x(0).toFixed(1)},${(padT + innerH).toFixed(1)} Z`

  return (
    <svg className={styles.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Progress chart">
      {/* min / max gridlines + labels */}
      {[max, min].map((v) => (
        <g key={v}>
          <line className={styles.grid} x1={padL} x2={W - padR} y1={y(v)} y2={y(v)} />
          <text className={styles.axis} x={padL - 4} y={y(v) + 3} textAnchor="end">
            {Math.round(v)}
          </text>
        </g>
      ))}

      <path className={styles.area} d={area} />
      <path className={styles.line} d={line} />
      {points.map((p, i) => (
        <circle key={p.t} className={styles.dot} cx={x(i)} cy={y(p.value)} r={n > 24 ? 1.5 : 2.5}>
          <title>{`${fmtDate(p.t)}: ${p.value}${unit}`}</title>
        </circle>
      ))}

      {/* first / last date labels */}
      <text className={styles.axis} x={padL} y={H - 8} textAnchor="start">
        {fmtDate(points[0].t)}
      </text>
      {n > 1 && (
        <text className={styles.axis} x={W - padR} y={H - 8} textAnchor="end">
          {fmtDate(points[n - 1].t)}
        </text>
      )}
    </svg>
  )
}
