export type Macros = { kcal: number; protein: number; carbs: number; fat: number }
export type Portion = { label: string; grams: number }

export type Food = {
  id: string
  name: string
  brand?: string
  category: string
  per100: Macros
  portions: Portion[]
  source: string
  sourceId?: string
  estimate?: boolean
  aliases?: string[]
  barcode?: string
}

export type MealId = 'desayuno' | 'almuerzo' | 'refaccion' | 'cena'

export const MEALS: { id: MealId; label: string }[] = [
  { id: 'desayuno', label: 'Desayuno' },
  { id: 'almuerzo', label: 'Almuerzo' },
  { id: 'refaccion', label: 'Refacción' },
  { id: 'cena', label: 'Cena' },
]

/** A food in a given amount. Macros are copied so later edits don't rewrite history. */
export type Item = {
  name: string
  grams: number
  portionLabel: string
  macros: Macros
  foodId?: string
  estimate?: boolean
}

export type LogEntry = Item & { id: string; date: string; meal: MealId; createdAt: number }
export type Recipe = { id: string; name: string; servings: number; items: Item[]; createdAt: number }
export type Weight = { date: string; kg: number }
export type Goal = 'bajar' | 'mantener'

export type Settings = {
  maintenance: number
  weightKg: number
  goal: Goal
  targets: Macros
  targetsChangedAt: string
  favorites: string[]
}
