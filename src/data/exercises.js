// Strength exercises, grouped by body region (each group alphabetical).
// These drive the dividers in the exercise dropdowns.
const UPPER_BODY = [
  'Barbell Row',
  'Bench Press',
  'Biceps Curl Standing',
  'Biceps Curl Standing Single Arm',
  'Chest Fly',
  'Decline Bench Press',
  'Dips',
  'Dips - Banded',
  'Dips - Machine',
  'Dips - Weighted',
  'Face Pull Seated',
  'Face Pull Standing',
  'Front Raises',
  'Gorilla Row',
  'Half-kneeling Landmine Press',
  'Hammer Curl',
  'Hammer Curl Single Arm',
  'Incline Bench Press',
  'Incline Curl',
  'Incline Curl Single Arm',
  'Lat Prayer',
  'Lat Pulldown',
  'Pendlay Row',
  'Preacher Curl',
  'Preacher Curl Single Arm',
  'Prone Row',
  'Pull-ups',
  'Push-ups',
  'Renegade Row',
  'Reverse Fly',
  'Seated Lateral Raises',
  'Seated Row',
  'Seated Row Single Arm',
  'Seated Shoulder Press',
  'Shrug',
  'Single Arm Lat Pulldown Half Kneeling',
  'Single Arm Lat Pulldown Seated',
  'Single Arm Row',
  'Skull Crusher',
  'Spider Curl',
  'Spider Curl Single Arm',
  'Standing Landmine Press',
  'Standing Lateral Raises',
  'Standing Shoulder Press',
  'T-bar Row',
  'Triceps Extension Overhead',
  'Triceps Extension Overhead Single Arm',
  'Triceps Extension/Pushdown',
  'Triceps Extension/Pushdown Single Arm',
  'Upside Down Kettlebell Press',
  'Wrist Curls',
  'Wrist Extensions',
]

const LOWER_BODY = [
  'Abduction Machine',
  'Adduction Machine',
  'Back Extension',
  'Bulgarian Split Squat',
  'Cable Kickback',
  'Cable Sidekick',
  'Calf Raises',
  'Cossack Squat',
  'Deadlift',
  'Hip Thrust',
  'Kettlebell Swing',
  'Leg Curl',
  'Leg Extension',
  'Leg Press',
  'Leg Press Single Leg',
  'Nordic Curl',
  'Pistol Squat',
  'Reverse Lunge',
  'Romanian Deadlift',
  'Single Leg Deadlift',
  'Split Squat',
  'Squat',
  'Staggered Stance Romanian Deadlift',
]

const CORE = [
  'Ab Wheel',
  'Ball Slams',
  'Cable Crunch',
  'Cable Rotation',
  'Copenhagen Plank Dips',
  'Deadbug',
  'Dragon Flag',
  'Farmers Carry',
  'Hang',
  'Hanging Leg Raises',
  'Hip Flexor Leg Raises',
  'Hollow Hold',
  'Jefferson Curl',
  'Kettlebell Halo',
  'Kettlebell Walk',
  'Landmine Rotation',
  'L-sit',
  'Pallof Press',
  'Plank',
  'Plank Drag',
  'Plate Pinch',
  'Shoulder Taps',
  'Side Plank Dips',
  'Sidebends',
  'Sit-ups',
  'Superman',
  'Toes to Bar',
  'Turkish Get up',
  'V-ups',
  'Windmill',
  'Windshield Wiper Hanging',
  'Windshield Wiper Lying',
  'Wood Chop',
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
  'Stairmaster',
]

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
  // Lower body
  Squat: ['Back squat', 'Front squat', 'Goblet squat', 'Smith machine', 'Belt squat', 'Hack squat', 'Overhead squat'],
  'Romanian Deadlift': ['Barbell', 'Free weights'],
  'Staggered Stance Romanian Deadlift': ['Barbell', 'Free weights'],
  Deadlift: ['Barbell', 'Free weights'],
  'Split Squat': ['Free weights', 'Barbell', 'Smith Machine'],
  'Bulgarian Split Squat': ['Free weights', 'Barbell', 'Smith Machine'],
  'Hip Thrust': ['Machine', 'Barbell', 'Smith Machine', 'Free weights'],
  'Leg Curl': ['Seated', 'Lying'],
  'Back Extension': ['Machine', 'Floor'],
  'Calf Raises': ['Seated', 'Standing', 'Free weights'],
  'Reverse Lunge': ['Barbell', 'Free weights'],
  // Upper body
  'Bench Press': ['Dumbbells', 'Barbell', 'Smith Machine'],
  'Incline Bench Press': ['Dumbbells', 'Barbell', 'Smith Machine'],
  'Decline Bench Press': ['Dumbbells', 'Barbell', 'Smith Machine'],
  Dips: ['Bar', 'Rings'],
  'Dips - Banded': ['Bar', 'Rings'],
  'Dips - Weighted': ['Bar', 'Rings'],
  'Seated Shoulder Press': ['Dumbbells', 'Barbell', 'Smith Machine', 'Machine'],
  'Standing Shoulder Press': ['Dumbbells', 'Barbell', 'Smith Machine'],
  'Chest Fly': ['Cable', 'Dumbbells', 'Machine'],
  'Reverse Fly': ['Cable', 'Machine'],
  'Standing Lateral Raises': ['Cable', 'Dumbbells', 'Machine'],
  'Front Raises': ['Dumbbells', 'Plate'],
  'Lat Pulldown': ['Cable', 'Machine'],
  'Single Arm Lat Pulldown Seated': ['Cable', 'Machine'],
  'Single Arm Lat Pulldown Half Kneeling': ['Cable'],
  'Pull-ups': ['Bar', 'Rings'],
  'Seated Row': ['Cable', 'Machine'],
  'Seated Row Single Arm': ['Cable', 'Machine'],
  'Biceps Curl Standing': ['Cable', 'Dumbbells', 'EZ Bar'],
  'Hammer Curl': ['Cable', 'Dumbbells'],
  'Preacher Curl': ['Dumbbells', 'Machine'],
  'Incline Curl': ['Cable', 'Dumbbells'],
  'Biceps Curl Standing Single Arm': ['Cable', 'Dumbbells', 'EZ Bar'],
  'Hammer Curl Single Arm': ['Cable', 'Dumbbells'],
  'Preacher Curl Single Arm': ['Dumbbells', 'Machine'],
  'Incline Curl Single Arm': ['Cable', 'Dumbbells'],
  'Triceps Extension Overhead': ['Cable', 'Dumbbells'],
  'Triceps Extension Overhead Single Arm': ['Cable', 'Dumbbell'],
  'Triceps Extension/Pushdown': ['Straight bar attachment', 'Rope attachment', 'Angled bar attachment'],
  'Skull Crusher': ['Dumbbell', 'EZ Bar', 'Barbell'],
  // Core / isometric / carries
  Deadbug: ['Bodyweight', 'Weighted'],
  'Sit-ups': ['Bodyweight', 'Weighted'],
  'Wood Chop': ['Horizontal', 'Low to High', 'High to Low'],
  'Farmers Carry': ['Single Arm', 'Both Arms', 'Overhead Single Arm', 'Overhead Both', 'Offset'],
  Hang: ['Dead', 'Active'],
  Plank: ['Forearm Plank', 'High Plank', 'Side Plank', 'Copenhagen Plank', 'Weighted Plank'],
  'Hollow Hold': ['Bodyweight', 'Weighted'],
}

// Legacy exercise names → current catalog names. Lets previously-logged
// workouts/plans resolve to the new exercises without rewriting stored data.
export const LEGACY_ALIASES = {
  'Bench Press (bar)': 'Bench Press (Barbell)',
  'Bench Press (Bar)': 'Bench Press (Barbell)',
  'Bench Press (free weights)': 'Bench Press (Dumbbells)',
  'Bench Press (Free weights)': 'Bench Press (Dumbbells)',
  'Bench Press (Machine)': 'Bench Press (Smith Machine)',
  'Leg Press (2 legs)': 'Leg Press',
  'Leg Press (1 leg)': 'Leg Press Single Leg',
  'Leg Curls': 'Leg Curl',
  'Bicep Curl': 'Biceps Curl Standing',
  Fly: 'Chest Fly',
  'Shoulder Press (seated)': 'Seated Shoulder Press',
  'Shoulder Press (standing)': 'Standing Shoulder Press',
  'Upside down KB Press': 'Upside Down Kettlebell Press',
  'Push-Up': 'Push-ups',
  'Landmine Press': 'Standing Landmine Press',
  'Lateral Raises': 'Standing Lateral Raises',
}

// Resolve a possibly-legacy name to the current catalog name.
export function canonicalName(name) {
  return LEGACY_ALIASES[name] ?? name
}

// The variants for a base exercise name, or null if it has none.
export function getVariants(baseName) {
  return EXERCISE_VARIANTS[baseName] ?? null
}

// Combine a base name + variant into the stored/displayed exercise name.
export function effectiveName(baseName, variant) {
  return variant ? `${baseName} (${variant})` : baseName
}

// Split a stored name back into { base, variant } for the editors. Legacy
// names are resolved to current ones first (e.g. "Leg Press (2 legs)").
export function splitVariant(fullName) {
  const name = canonicalName(fullName)
  if (!name) return { base: '', variant: '' }
  for (const [base, variants] of Object.entries(EXERCISE_VARIANTS)) {
    for (const v of variants) {
      if (name === `${base} (${v})`) return { base, variant: v }
    }
  }
  return { base: name, variant: '' }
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
