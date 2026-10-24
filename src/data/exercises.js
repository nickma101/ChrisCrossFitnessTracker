// Strength exercises, grouped by body region (each group alphabetical).
// These drive the dividers in the exercise dropdowns.
const UPPER_BODY = [
  'Bench Press',
  'Incline Bench Press',
  'Bicep Curl',
  'Dips',
  'Fly',
  'Hang',
  'Landmine Press',
  'Lat Pulldown',
  'Lateral Raises',
  'Push-ups',
  'Reverse Fly',
  'Seated Row',
  'Shoulder Press (seated)',
  'Shoulder Press (standing)',
  'Single Arm Row',
  'Upside down KB Press',
]

const LOWER_BODY = [
  'Back Extension',
  'Hip Thrust',
  'Leg Curls',
  'Leg Press (1 leg)',
  'Leg Press (2 legs)',
  'Romanian Deadlift',
  'Squat',
]

const CORE = [
    'Cable Rotation',
  'Plank Drag'
]

// Flat list of all strength exercises (used for validation / ALL_EXERCISES).
export const EXERCISES = [...UPPER_BODY, ...LOWER_BODY, ...CORE]

// Warm-up / cardio exercises (logged as minutes + intensity), alphabetical.
export const CARDIO_EXERCISES = [
    'Cycling',
  'Jump Rope',
  'Rowing',
  'Running',
  'Ski erg',
  'Stairmaster']

// Intensity options for cardio.
export const INTENSITIES = ['Low', 'Medium', 'High']

// Grouped options for the exercise dropdowns (body-region dividers + cardio).
export const EXERCISE_GROUPS = [
    { label: 'Warm-up / Cardio', options: CARDIO_EXERCISES },
  { label: 'Upper body', options: UPPER_BODY },
  { label: 'Lower body', options: LOWER_BODY },
  { label: 'Core', options: CORE },
]

export const ALL_EXERCISES = [...EXERCISES, ...CARDIO_EXERCISES]

// Whether an exercise is a cardio/warm-up type (minutes + intensity).
export function isCardio(name) {
  return CARDIO_EXERCISES.includes(name)
}

// Cardio exercises that also offer an optional distance (km) field.
export const DISTANCE_CARDIO = ['Running']

export function hasDistance(name) {
  return DISTANCE_CARDIO.includes(name)
}

// Exercise-specific sub-options. Picking a variant makes it a distinct
// exercise (stored as "Base (Variant)"), tracked separately in stats/history.
export const EXERCISE_VARIANTS = {
  'Bench Press': ['Bar', 'Free weights', 'Machine'],
}

// The variants for a base exercise name, or null if it has none.
export function getVariants(baseName) {
  return EXERCISE_VARIANTS[baseName] ?? null
}

// Combine a base name + variant into the stored/displayed exercise name.
export function effectiveName(baseName, variant) {
  return variant ? `${baseName} (${variant})` : baseName
}

// Split a stored name back into { base, variant } for the editors.
export function splitVariant(fullName) {
  if (!fullName) return { base: '', variant: '' }
  for (const [base, variants] of Object.entries(EXERCISE_VARIANTS)) {
    for (const v of variants) {
      if (fullName === `${base} (${v})`) return { base, variant: v }
    }
  }
  return { base: fullName, variant: '' }
}

// True when an exercise has variants but none has been chosen yet.
export function needsVariant(fullName) {
  const { base, variant } = splitVariant(fullName)
  return Boolean(getVariants(base)) && !variant
}

// The ranked list of focus categories.
export const CATEGORIES = ['Upper body', 'Lower body', 'Core', 'Cardio']

// Maps an exercise (any name/variant) to its focus category, or null.
export function exerciseCategory(name) {
  const { base } = splitVariant(name)
  if (CARDIO_EXERCISES.includes(base)) return 'Cardio'
  if (UPPER_BODY.includes(base)) return 'Upper body'
  if (LOWER_BODY.includes(base)) return 'Lower body'
  if (CORE.includes(base)) return 'Core'
  return null
}
