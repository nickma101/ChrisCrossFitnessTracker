import { CATEGORIES } from '../../data/exercises.js'
import { CATEGORY_COLORS } from '../../lib/progress.js'
import styles from './charts.module.css'

// Stacked bars of logged exercises by focus category per week.
// weeks: [{ label, counts, total }] oldest → newest (from focusByWeek()).
export default function FocusBars({ weeks }) {
  if (!weeks || weeks.length === 0 || weeks.every((w) => w.total === 0)) {
    return <p className={styles.empty}>No data yet.</p>
  }

  const barW = 18
  const gap = 12
  const padT = 8
  const padB = 20
  const innerH = 90
  const H = padT + innerH + padB
  const W = weeks.length * (barW + gap) + gap

  return (
    <div>
      <svg className={styles.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Focus by week">
        {weeks.map((wk, i) => {
          const xLeft = gap + i * (barW + gap)
          let yCursor = padT + innerH
          const segs = []
          if (wk.total > 0) {
            for (const cat of CATEGORIES) {
              const c = wk.counts[cat]
              if (!c) continue
              const h = (c / wk.total) * innerH
              yCursor -= h
              segs.push(
                <rect key={cat} x={xLeft} y={yCursor} width={barW} height={h} fill={CATEGORY_COLORS[cat]}>
                  <title>{`${wk.label} · ${cat}: ${c}`}</title>
                </rect>,
              )
            }
          } else {
            segs.push(
              <rect
                key="empty"
                x={xLeft}
                y={padT + innerH - 3}
                width={barW}
                height={3}
                fill="var(--border)"
              />,
            )
          }
          const showLabel = weeks.length <= 5 || i % 2 === 0
          return (
            <g key={wk.start}>
              {segs}
              {showLabel && (
                <text
                  className={styles.axis}
                  x={xLeft + barW / 2}
                  y={H - 6}
                  textAnchor="middle"
                >
                  {wk.label}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <div className={styles.legend}>
        {CATEGORIES.map((cat) => (
          <span key={cat} className={styles.legendItem}>
            <span className={styles.swatch} style={{ background: CATEGORY_COLORS[cat] }} />
            {cat}
          </span>
        ))}
      </div>
    </div>
  )
}
