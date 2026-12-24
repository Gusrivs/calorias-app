import type { ExerciseSets, Intensity, Weight, WorkoutType } from '../types'

/** MET values from the 2024 Adult Compendium, pacompendium.com/conditioning-exercise
 * (02048/02049 elliptical, 02054/02050 weights, 02210/02214 high intensity interval exercise). */
export const MET: Record<WorkoutType, Record<Intensity, number>> = {
  eliptica: { moderada: 5.0, intensa: 9.0 },
  pesas: { moderada: 3.5, intensa: 6.0 },
  hiit: { moderada: 7.0, intensa: 11.0 },
}

/** Hevy's shared text has no duration, so it is estimated from the number of sets. */
export const MINUTES_PER_SET = 2.5

/** Calories above resting: the resting part is already inside maintenance calories. */
export function burned(type: WorkoutType, intensity: Intensity, minutes: number, weightKg: number, percent = 100): number {
  return ((MET[type][intensity] - 1) * 3.5 * weightKg * minutes * percent) / (200 * 100)
}

export function currentWeight(weights: Weight[], fallback: number): number {
  return weights.reduce<Weight | null>((a, b) => (!a || b.date > a.date ? b : a), null)?.kg ?? fallback
}

export type HevyWorkout = {
  name: string
  date?: string
  time?: string
  exercises: ExerciseSets[]
  setCount: number
}

const MONTHS: Record<string, number> = {
  ene: 1, jan: 1, feb: 2, mar: 3, abr: 4, apr: 4, may: 5, jun: 6, jul: 7, ago: 8, aug: 8, sep: 9, oct: 10, nov: 11, dic: 12, dec: 12,
}
const SET_LINE = /^(?:serie|set)\s+\d+\s*:\s*(.+)$/i

function parseDate(line: string): { date?: string; time?: string } {
  const es = line.match(/(\d{1,2})\s+de\s+([a-z]{3})[a-z]*\.?\s+(?:de\s+)?(\d{4})/i)
  const en = es ? null : line.match(/\b([a-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})/i)
  const [day, month, year] = es ? [es[1], es[2], es[3]] : en ? [en[2], en[1], en[3]] : ['', '', '']
  const m = MONTHS[month.toLowerCase()]
  if (!m) return {}
  const pad = (n: number | string) => String(n).padStart(2, '0')
  const t = line.match(/(\d{1,2}):(\d{2})\s*(?:([ap])\.?\s*m\.?)?/i)
  let time: string | undefined
  if (t) {
    let hour = Number(t[1])
    if (t[3]) hour = (hour % 12) + (t[3].toLowerCase() === 'p' ? 12 : 0)
    time = `${pad(hour)}:${t[2]}`
  }
  return { date: `${year}-${pad(m)}-${pad(day)}`, time }
}

/** Reads the text Hevy shares: title, date, then one block per exercise. */
export function parseHevy(text: string): HevyWorkout | null {
  const lines = text.split(/\r?\n/).map((l) => l.trim())
  const exercises: ExerciseSets[] = []
  let current: ExerciseSets | null = null
  let pending: string | null = null

  for (const line of lines) {
    if (!line) {
      current = null
      pending = null
      continue
    }
    const set = line.match(SET_LINE)
    if (set) {
      if (!current) {
        current = { name: pending ?? 'Ejercicio', sets: [] }
        exercises.push(current)
      }
      current.sets.push(set[1].trim())
      continue
    }
    if (/^(@|https?:)/i.test(line)) continue
    // A text line right after sets starts the next exercise; later lines before its sets are notes.
    if (current) {
      current = null
      pending = line
    } else pending ??= line
  }
  if (!exercises.length) return null

  const first = lines.find((l) => l !== '')!
  const dated = lines.slice(0, 4).map(parseDate).find((d) => d.date)
  return {
    name: first === exercises[0].name || SET_LINE.test(first) ? 'Gym' : first,
    ...dated,
    exercises,
    setCount: exercises.reduce((a, e) => a + e.sets.length, 0),
  }
}
