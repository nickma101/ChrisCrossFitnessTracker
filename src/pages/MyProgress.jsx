import { useMemo } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import StatsPanel from '../components/StatsPanel.jsx'
import ProgressCharts from '../components/ProgressCharts.jsx'
import { useAppData } from '../context/AppDataContext.jsx'
import styles from './MyProgress.module.css'

function startOfWeek(now = new Date()) {
  const d = new Date(now)
  const day = (d.getDay() + 6) % 7 // 0 = Monday
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - day)
  return d.getTime()
}

export default function MyProgress() {
  const { sessions, goals, updateGoals } = useAppData()

  const thisWeek = useMemo(
    () => sessions.filter((s) => s.performedAt >= startOfWeek()).length,
    [sessions],
  )

  // Past 5 weeks (oldest → newest, ending with the current week): whether the
  // weekly workout goal was reached.
  const weeks = useMemo(() => {
    const goal = goals.weeklyWorkoutGoal
    const thisMonday = new Date(startOfWeek())
    const out = []
    for (let i = 4; i >= 0; i--) {
      const start = new Date(thisMonday)
      start.setDate(start.getDate() - i * 7)
      const end = new Date(start)
      end.setDate(end.getDate() + 7)
      const count = sessions.filter(
        (s) => s.performedAt >= start.getTime() && s.performedAt < end.getTime(),
      ).length
      out.push({
        key: start.getTime(),
        label: start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        met: count >= goal,
        current: i === 0,
      })
    }
    return out
  }, [sessions, goals])

  const goal = goals.weeklyWorkoutGoal
  const pct = goal > 0 ? Math.min(100, Math.round((thisWeek / goal) * 100)) : 0
  const goalMet = thisWeek >= goal

  return (
    <div>
      <PageHeader icon="📈" title="MyProgress" subtitle="Your stats and goal tracking" />

      <section className={styles.goalCard}>
        <div className={styles.goalTop}>
          <span className={styles.goalLabel}>This week</span>
          <span className={styles.goalCount}>
            {thisWeek} / {goal} workouts
          </span>
        </div>
        <div className={styles.bar}>
          <div
            className={`${styles.barFill} ${goalMet ? styles.barMet : ''}`.trim()}
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className={styles.goalNote}>
          {goalMet
            ? '🎉 Weekly goal reached — nice work!'
            : `${goal - thisWeek} more to hit your weekly goal.`}
        </p>
        <div className={styles.goalSetter}>
          <span className={styles.goalSetterLabel}>Target workouts per week</span>
          <div className={styles.stepper}>
            <button
              type="button"
              className={styles.stepBtn}
              onClick={() => updateGoals({ weeklyWorkoutGoal: Math.max(1, goal - 1) })}
              aria-label="Decrease weekly goal"
            >
              −
            </button>
            <span className={styles.stepValue}>{goal}</span>
            <button
              type="button"
              className={styles.stepBtn}
              onClick={() => updateGoals({ weeklyWorkoutGoal: Math.min(14, goal + 1) })}
              aria-label="Increase weekly goal"
            >
              +
            </button>
          </div>
        </div>
      </section>

      {sessions.length > 0 && (
        <section className={styles.weeks}>
          <h2 className={styles.weeksTitle}>
            Last 5 weeks · goal {goals.weeklyWorkoutGoal}/week
          </h2>
          <div className={styles.weekRow}>
            {weeks.map((w) => (
              <div key={w.key} className={styles.weekCell}>
                {w.met ? (
                  <span className={styles.met}>✓</span>
                ) : w.current ? (
                  <span className={styles.progress}>⏳</span>
                ) : (
                  <span className={styles.missed}>✗</span>
                )}
                <span className={styles.weekLabel}>{w.label}</span>
                {w.current && <span className={styles.now}>now</span>}
              </div>
            ))}
          </div>
        </section>
      )}

      {sessions.length > 0 && (
        <>
          <h2 className={styles.sectionTitle}>Progress</h2>
          <ProgressCharts sessions={sessions} />
        </>
      )}

      <h2 className={styles.sectionTitle}>Statistics</h2>
      <div className={styles.statsWrap}>
        <StatsPanel sessions={sessions} />
      </div>
    </div>
  )
}
