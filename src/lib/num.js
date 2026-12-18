// Parse a user-entered number, accepting a comma OR a dot as the decimal
// separator (e.g. "2,5" and "2.5" both become 2.5). Returns null for blank or
// invalid input.
export function parseNum(value) {
  if (value === '' || value == null) return null
  const n = Number(String(value).replace(',', '.').trim())
  return Number.isFinite(n) ? n : null
}
