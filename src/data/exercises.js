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
