import { getVariants, effectiveName, splitVariant } from '../data/exercises.js'
import styles from './VariantPicker.module.css'

// Little selectable buttons for an exercise's variant (e.g. Bar / Free weights
// / Machine). Renders nothing for exercises without variants. A selection is
// required — a hint shows until one is picked. `onChange` receives the full
// combined name (e.g. "Bench Press (Bar)").
export default function VariantPicker({ name, onChange }) {
  const { base, variant } = splitVariant(name)
  const variants = getVariants(base)
  if (!variants) return null

  return (
    <div className={styles.wrap}>
      <div className={styles.row} role="group" aria-label="Exercise type">
        {variants.map((v) => (
          <button
            key={v}
            type="button"
            className={`${styles.btn} ${variant === v ? styles.on : ''}`.trim()}
            aria-pressed={variant === v}
            onClick={() => onChange(effectiveName(base, v))}
          >
            {v}
          </button>
        ))}
      </div>
      {!variant && <span className={styles.hint}>Pick a type</span>}
    </div>
  )
}
