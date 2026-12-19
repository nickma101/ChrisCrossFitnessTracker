import { useEffect, useMemo, useRef, useState } from 'react'
import { EXERCISE_GROUPS } from '../data/exercises.js'
import styles from './ExercisePicker.module.css'

// A searchable exercise selector. `value` is the base exercise name;
// `onChange(name)` fires when one is picked.
export default function ExercisePicker({ value, onChange, placeholder = 'Choose an exercise…' }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const wrapRef = useRef(null)
  const searchRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  useEffect(() => {
    if (open) searchRef.current?.focus()
  }, [open])

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return EXERCISE_GROUPS
    return EXERCISE_GROUPS.map((g) => ({
      label: g.label,
      options: g.options.filter((n) => n.toLowerCase().includes(q)),
    })).filter((g) => g.options.length)
  }, [query])

  const pick = (name) => {
    onChange(name)
    setQuery('')
    setOpen(false)
  }

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <button
        type="button"
        className={styles.field}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className={value ? styles.value : styles.placeholder}>{value || placeholder}</span>
        <span className={styles.chev} aria-hidden="true">
          ▾
        </span>
      </button>

      {open && (
        <div className={styles.panel}>
          <input
            ref={searchRef}
            className={styles.search}
            type="text"
            value={query}
            placeholder="Search exercises…"
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpen(false)
            }}
          />
          <div className={styles.list} role="listbox">
            {groups.length === 0 ? (
              <p className={styles.empty}>No matches</p>
            ) : (
              groups.map((g) => (
                <div key={g.label} className={styles.group}>
                  <div className={styles.groupLabel}>{g.label}</div>
                  {g.options.map((n) => (
                    <button
                      type="button"
                      key={n}
                      role="option"
                      aria-selected={n === value}
                      className={`${styles.option} ${n === value ? styles.optionActive : ''}`.trim()}
                      onClick={() => pick(n)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
