import styles from './charts.module.css'

// Tiny inline trend line. values: number[] oldest → newest.
export default function Sparkline({ values, width = 64, height = 20 }) {
  if (!values || values.length < 2) return null
  let min = Math.min(...values)
  let max = Math.max(...values)
  if (min === max) {
    min -= 1
    max += 1
  }
  const n = values.length
  const x = (i) => (i / (n - 1)) * (width - 2) + 1
  const y = (v) => height - 1 - ((v - min) / (max - min)) * (height - 2)
  const d = values.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  return (
    <svg
      className={styles.spark}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Recent trend"
    >
      <path className={styles.sparkLine} d={d} />
    </svg>
  )
}
