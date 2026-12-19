import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Button from '../components/Button.jsx'
import PlanCard from '../components/PlanCard.jsx'
import { usePlans } from '../context/TrainingPlansContext.jsx'
import { useActiveWorkout } from '../context/ActiveWorkoutContext.jsx'
import { describeSchedule, isScheduledToday } from '../data/schedule.js'
import { draftFromPlan, scratchDraft, loggedCount } from '../lib/workoutDraft.js'
import { parsePlanFromFile, downloadTemplate } from '../lib/excel.js'
import styles from './Workout.module.css'
import mt from './MyTraining.module.css'

function PlanRow({ plan, onStart, onEdit, highlight }) {
  const count = plan.exercises?.length ?? 0
  const scheduleText = describeSchedule(plan.schedule)
  return (
    <div className={`${styles.row} ${highlight ? styles.highlight : ''}`.trim()}>
      <div className={styles.rowInfo}>
        <h3 className={styles.rowName}>{plan.name}</h3>
        <p className={styles.rowMeta}>
          {count} {count === 1 ? 'exercise' : 'exercises'}
          {scheduleText ? ` · ${scheduleText}` : ''}
        </p>
      </div>
      <div className={styles.rowActions}>
        <Button variant="ghost" className={styles.editBtn} onClick={() => onEdit(plan)}>
          Edit
        </Button>
        <Button onClick={() => onStart(plan)}>Start</Button>
      </div>
    </div>
  )
}

export default function Workout() {
  const navigate = useNavigate()
  const { plans, loading, deletePlan } = usePlans()
  const { active, startWorkout } = useActiveWorkout()
  const planFileRef = useRef(null)
  const [planImportError, setPlanImportError] = useState('')

  const scheduledToday = plans.filter((p) => isScheduledToday(p))
  const onEdit = (plan) => navigate(`/mytraining/${plan.id}/edit`)

  // Confirm before replacing an in-progress workout; otherwise resume it.
  const guardActive = (message) => {
    if (!active) return true
    if (window.confirm(message)) return true
    navigate('/workout/session')
    return false
  }

  const startPlan = (plan) => {
    if (!guardActive('You have a workout in progress. Discard it and start this plan?')) return
    startWorkout(draftFromPlan(plan))
    navigate('/workout/session')
  }

  const startScratch = () => {
    if (!guardActive('You have a workout in progress. Discard it and start a blank workout?')) return
    startWorkout(scratchDraft())
    navigate('/workout/session')
  }

  const handleDelete = (plan) => {
    if (window.confirm(`Delete "${plan.name}"? This can't be undone.`)) {
      deletePlan(plan.id)
    }
  }

  // Import a plan spreadsheet into the plan editor, pre-filled.
  const handlePlanFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setPlanImportError('')
    try {
      const prefill = await parsePlanFromFile(file)
      navigate('/mytraining/new', { state: { prefill } })
    } catch (err) {
      setPlanImportError(err.message ?? 'Could not read that file.')
    }
  }

  return (
    <div>
      <PageHeader icon="🏋️" title="Workout" subtitle="Start a workout, then manage your plans" />

      {active && (
        <section className={styles.resume}>
          <div className={styles.resumeInfo}>
            <h3 className={styles.resumeTitle}>Workout in progress</h3>
            <p className={styles.resumeMeta}>
              {active.name || 'Workout'} · {loggedCount(active.log)} logged
            </p>
          </div>
          <Button onClick={() => navigate('/workout/session')}>Resume</Button>
        </section>
      )}

      <Button variant="secondary" className={styles.scratchBtn} onClick={startScratch}>
        ＋ Log a workout from scratch
      </Button>

      {scheduledToday.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Scheduled today</h2>
          <div className={styles.list}>
            {scheduledToday.map((plan) => (
              <PlanRow key={plan.id} plan={plan} onStart={startPlan} onEdit={onEdit} highlight />
            ))}
          </div>
        </section>
      )}

      {/* MyTraining — design and manage your plans. */}
      <div className={mt.sectionHead}>
        <h2 className={mt.sectionTitle}>MyTraining</h2>
      </div>

      {loading ? (
        <p className={mt.loading}>Loading your plans…</p>
      ) : plans.length === 0 ? (
        <EmptyState
          icon="🧩"
          message="No plans yet. Create one from scratch or import an Excel plan below."
          action={<Button onClick={() => navigate('/mytraining/new')}>＋ New plan</Button>}
        />
      ) : (
        <div className={mt.list}>
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} onStart={startPlan} onDelete={handleDelete} />
          ))}
        </div>
      )}

      <div className={mt.actions}>
        <Button className={mt.fullBtn} onClick={() => navigate('/mytraining/new')}>
          ＋ New plan
        </Button>
        <div className={mt.importRow}>
          <Button
            variant="secondary"
            className={mt.importBtn}
            onClick={() => planFileRef.current?.click()}
          >
            ⬆ Import Excel
          </Button>
          <Button variant="ghost" className={mt.importBtn} onClick={downloadTemplate}>
            Download template
          </Button>
        </div>
        {planImportError && <p className={mt.importError}>{planImportError}</p>}
        <input ref={planFileRef} type="file" accept=".xlsx,.xls,.csv" onChange={handlePlanFile} hidden />
      </div>
    </div>
  )
}
