import Dexie, { type Table } from 'dexie'
import type { Food, LogEntry, Recipe, Settings, Weight, Workout } from '../types'

class AppDB extends Dexie {
  log!: Table<LogEntry, string>
  foods!: Table<Food, string>
  recipes!: Table<Recipe, string>
  weights!: Table<Weight, string>
  meta!: Table<{ key: string; value: Settings }, string>
  workouts!: Table<Workout, string>

  constructor() {
    super('mi-dieta')
    this.version(1).stores({ log: 'id, date, createdAt', foods: 'id, barcode', recipes: 'id', weights: 'date', meta: 'key' })
    // Version 2 only adds a table; what is already on the phone stays.
    this.version(2).stores({ workouts: 'id, date' })
  }
}

export const db = new AppDB()

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export const saveSettings = (value: Settings) => db.meta.put({ key: 'settings', value })
export const getSettings = async () => (await db.meta.get('settings'))?.value

export type Backup = {
  app: 'mi-dieta'
  version: 2
  exportedAt: string
  settings?: Settings
  log: LogEntry[]
  foods: Food[]
  recipes: Recipe[]
  weights: Weight[]
  workouts: Workout[]
}

export async function exportData(): Promise<Backup> {
  return {
    app: 'mi-dieta',
    version: 2,
    exportedAt: new Date().toISOString(),
    settings: await getSettings(),
    log: await db.log.toArray(),
    foods: await db.foods.toArray(),
    recipes: await db.recipes.toArray(),
    weights: await db.weights.toArray(),
    workouts: await db.workouts.toArray(),
  }
}

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const isNum = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
const isStr = (v: unknown) => typeof v === 'string'
const isMacros = (v: unknown) => isObj(v) && ['kcal', 'protein', 'carbs', 'fat'].every((k) => isNum(v[k]))
const isItem = (v: unknown) => isObj(v) && isStr(v.name) && isNum(v.grams) && isStr(v.portionLabel) && isMacros(v.macros)

/** Throws before anything is touched if the file is not a complete backup. */
export function parseBackup(text: string): Backup {
  const fail = () => {
    throw new Error('El archivo no es un respaldo válido de Mi Dieta.')
  }
  let b: unknown
  try {
    b = JSON.parse(text)
  } catch {
    fail()
  }
  if (!isObj(b) || b.app !== 'mi-dieta' || (b.version !== 1 && b.version !== 2)) fail()
  const o = b as Obj
  // Backups made before exercise tracking have no workouts.
  if (o.version === 1) o.workouts = []
  const every = (key: string, ok: (v: Obj) => boolean) => {
    const list = o[key]
    if (!Array.isArray(list) || !list.every((v) => isObj(v) && ok(v))) fail()
  }
  every('log', (v) => isStr(v.id) && isStr(v.date) && isStr(v.meal) && isItem(v))
  every('foods', (v) => isStr(v.id) && isStr(v.name) && isMacros(v.per100) && Array.isArray(v.portions))
  every('recipes', (v) => isStr(v.id) && isStr(v.name) && isNum(v.servings) && Array.isArray(v.items) && v.items.every(isItem))
  every('weights', (v) => isStr(v.date) && isNum(v.kg))
  every(
    'workouts',
    (v) =>
      isStr(v.id) && isStr(v.date) && isStr(v.name) && isNum(v.minutes) && isNum(v.kcal) &&
      ['hiit', 'eliptica', 'pesas'].includes(v.type as string) &&
      (v.exercises === undefined ||
        (Array.isArray(v.exercises) && v.exercises.every((x) => isObj(x) && isStr(x.name) && Array.isArray(x.sets)))),
  )
  const s = o.settings
  if (s !== undefined && !(isObj(s) && isMacros(s.targets) && isNum(s.maintenance) && Array.isArray(s.favorites))) fail()
  return { ...o, version: 2 } as unknown as Backup
}

export async function importData(b: Backup): Promise<void> {
  await db.transaction('rw', [db.log, db.foods, db.recipes, db.weights, db.meta, db.workouts], async () => {
    await Promise.all([db.log.clear(), db.foods.clear(), db.recipes.clear(), db.weights.clear(), db.meta.clear(), db.workouts.clear()])
    await db.log.bulkAdd(b.log)
    await db.foods.bulkAdd(b.foods)
    await db.recipes.bulkAdd(b.recipes)
    await db.weights.bulkAdd(b.weights)
    await db.workouts.bulkAdd(b.workouts)
    if (b.settings) await saveSettings(b.settings)
  })
}
