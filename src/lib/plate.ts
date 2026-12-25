import type { Item, Macros } from '../types'
import { sum } from './nutrition'

export type Plate = { items: Item[]; total: Macros; grams: number; warnings: string[] }

const FIELDS = {
  peso_promedio_g: 'peso',
  calorias_kcal: 'calorías',
  carbohidratos_g: 'carbohidratos',
  proteina_g: 'proteína',
  grasas_g: 'grasas',
} as const

type Obj = Record<string, unknown>

const toNumber = (v: unknown): number | null => {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v.trim().replace(',', '.')) : v
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : null
}

/** Chat apps wrap the JSON in code fences or sentences, and sometimes swap quotes or spaces. */
function readJson(text: string): unknown {
  const start = text.search(/[[{]/)
  const end = Math.max(text.lastIndexOf('}'), text.lastIndexOf(']'))
  if (start >= 0 && end > start) {
    const body = text.slice(start, end + 1).replace(/\u00a0/g, ' ')
    for (const candidate of [body, body.replace(/[“”]/g, '"')]) {
      try {
        return JSON.parse(candidate)
      } catch {
        // try the next form
      }
    }
  }
  throw new Error('No pude leer el JSON. Copia la respuesta completa, desde la primera { hasta la última }.')
}

/** Reads a plate analysis: { items: [{ alimento, peso_promedio_g, calorias_kcal, … }], totales }. */
export function parsePlate(text: string): Plate {
  const data = readJson(text)
  const list = Array.isArray(data) ? data : (data as Obj | null)?.items
  if (!Array.isArray(list) || !list.length) throw new Error('El JSON no trae la lista "items".')

  const warnings: string[] = []
  const items = list.map((raw: unknown, i): Item => {
    const o = (typeof raw === 'object' && raw !== null ? raw : {}) as Obj
    const name = typeof o.alimento === 'string' ? o.alimento.trim() : ''
    if (!name) throw new Error(`Al alimento ${i + 1} le falta el nombre ("alimento").`)
    const read = (key: keyof typeof FIELDS) => {
      const n = toNumber(o[key])
      if (n === null) throw new Error(`A "${name}" le falta ${FIELDS[key]} ("${key}").`)
      return n
    }
    const grams = read('peso_promedio_g')
    if (!grams) throw new Error(`"${name}" tiene peso 0.`)
    const macros = { kcal: read('calorias_kcal'), protein: read('proteina_g'), carbs: read('carbohidratos_g'), fat: read('grasas_g') }
    const fromMacros = 4 * macros.protein + 4 * macros.carbs + 9 * macros.fat
    if (Math.abs(fromMacros - macros.kcal) > Math.max(40, 0.25 * macros.kcal)) {
      warnings.push(`Revisa "${name}": sus macros no cuadran con sus calorías.`)
    }
    return { name, grams, portionLabel: `${Math.round(grams)} g`, macros, estimate: true }
  })

  const total = sum(items.map((i) => i.macros))
  // The app adds up the items itself; a different total in the text is worth a warning.
  const stated = toNumber((data as { totales?: Obj }).totales?.calorias_kcal)
  if (stated !== null && Math.abs(stated - total.kcal) > 5) {
    warnings.push(`El total del texto (${Math.round(stated)} kcal) no es la suma de los alimentos. Uso la suma.`)
  }
  return { items, total, grams: items.reduce((a, i) => a + i.grams, 0), warnings }
}
