/** Local calendar date as YYYY-MM-DD (never UTC, so late-night meals stay on their day). */
export function toISO(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export const todayISO = () => toISO(new Date())

export function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  return toISO(new Date(y, m - 1, d + n))
}

export function dayLabel(iso: string): string {
  if (iso === todayISO()) return 'Hoy'
  if (iso === addDays(todayISO(), -1)) return 'Ayer'
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('es-SV', { weekday: 'short', day: 'numeric', month: 'short' })
}
