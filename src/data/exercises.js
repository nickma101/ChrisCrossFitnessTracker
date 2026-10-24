// Strength exercises (logged as sets × reps × weight), alphabetical.
export const EXERCISES = [
  'Back Extension',
  'Bench Press (bar)',
  'Bench Press (free weights)',
  'Bicep Curl',
  'Cable Rotation',
  'Hang',
  'Hip Thrust',
  'Lat Pulldown',
  'Leg Curls',
  'Leg Press (1 leg)',
  'Leg Press (2 legs)',
  'Plank Drag',
  'Romanian Deadlift',
  'Shoulder Press',
  'Single Arm Row',
  'Squat',
]

// Warm-up / cardio exercises (logged as minutes + intensity), alphabetical.
export const CARDIO_EXERCISES = ['Cycling', 'Elliptical', 'Jump Rope', 'Rowing', 'Running']

// Intensity options for cardio.
export const INTENSITIES = ['Low', 'Medium', 'High']

// Grouped options for the exercise dropdowns (strength + cardio).
export const EXERCISE_GROUPS = [
  { label: 'Exercises', options: EXERCISES },
  { label: 'Warm-up / Cardio', options: CARDIO_EXERCISES },
]

export const ALL_EXERCISES = [...EXERCISES, ...CARDIO_EXERCISES]

// Whether an exercise is a cardio/warm-up type (minutes + intensity).
export function isCardio(name) {
  return CARDIO_EXERCISES.includes(name)
}
