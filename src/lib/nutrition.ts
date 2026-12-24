import type { Food, Goal, Item, Macros, Recipe, Weight } from '../types'
import { addDays } from './dates'

export const ZERO: Macros = { kcal: 0, protein: 0, carbs: 0, fat: 0 }
export const MIN_KCAL = 1500
export const CUT_DEFICIT = 350
export const ADJUST_STEP = 125

export function scale(per100: Macros, grams: number): Macros {
  const f = grams / 100
  return { kcal: per100.kcal * f, protein: per100.protein * f, carbs: per100.carbs * f, fat: per100.fat * f }
}

export function sum(list: Macros[]): Macros {
  return list.reduce(
    (a, b) => ({
      kcal: a.kcal + b.kcal,
      protein: a.protein + b.protein,
      carbs: a.carbs + b.carbs,
      fat: a.fat + b.fat,
    }),
    ZERO,
  )
}

export function makeItem(food: Food, grams: number, portionLabel: string): Item {
  return {
    name: food.name,
    grams,
    portionLabel,
    macros: scale(food.per100, grams),
    foodId: food.id,
    estimate: food.estimate,
  }
}

const to5 = (n: number) => Math.round(n / 5) * 5

/** Starting targets. They are estimates; the weight trend corrects them later. */
export function suggestTargets(maintenance: number, weightKg: number, goal: Goal): Macros {
  const raw = goal === 'bajar' ? maintenance - CUT_DEFICIT : maintenance
  const kcal = Math.max(MIN_KCAL, Math.round(raw / 25) * 25)
  const protein = Math.min(180, to5(1.6 * weightKg))
  const fat = to5((kcal * 0.29) / 9)
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4))
  return { kcal, protein, carbs, fat }
}

/** Protein stays fixed; the calorie change goes to carbs. */
export function adjustTargets(t: Macros, delta: number): Macros {
  return { ...t, kcal: t.kcal + delta, carbs: Math.max(0, t.carbs + Math.round(delta / 4)) }
}

export function recipeToFood(r: Recipe): Food {
  const grams = r.items.reduce((a, i) => a + i.grams, 0) || 1
  const total = sum(r.items.map((i) => i.macros))
  return {
    id: `recipe:${r.id}`,
    name: r.name,
    category: 'Mis platos',
    per100: scale(total, (100 * 100) / grams),
    portions: [{ label: '1 porción', grams: grams / (r.servings || 1) }],
    source: 'Mis platos',
    estimate: r.items.some((i) => i.estimate),
  }
}

export type Trend =
  | { status: 'insufficient' }
  | { status: 'wait'; changePct: number }
  | { status: 'ok'; changePct: number }
  | { status: 'adjust'; changePct: number; delta: number; reason: string }

const avg = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length

/** Compares the average weight of the last 7 days against the 7 days before. */
export function weightTrend(
  weights: Weight[],
  today: string,
  goal: Goal,
  targetKcal: number,
  targetsChangedAt: string,
): Trend {
  const between = (from: number, to: number) =>
    weights.filter((w) => w.date >= addDays(today, from) && w.date <= addDays(today, to)).map((w) => w.kg)
  const prev = between(-13, -7)
  const last = between(-6, 0)
  if (prev.length < 3 || last.length < 3) return { status: 'insufficient' }

  const changePct = ((avg(last) - avg(prev)) / avg(prev)) * 100
  let delta = 0
  let reason = ''
  if (goal === 'bajar') {
    if (changePct > -0.25) [delta, reason] = [-ADJUST_STEP, 'Estás bajando muy lento.']
    else if (changePct < -1) [delta, reason] = [ADJUST_STEP, 'Estás bajando demasiado rápido.']
  } else {
    if (changePct > 0.5) [delta, reason] = [-ADJUST_STEP, 'Estás subiendo de peso.']
    else if (changePct < -0.5) [delta, reason] = [ADJUST_STEP, 'Estás bajando de peso.']
  }
  if (delta === 0 || targetKcal + delta < MIN_KCAL) return { status: 'ok', changePct }
  // Give a new target two weeks before judging it.
  if (targetsChangedAt > addDays(today, -14)) return { status: 'wait', changePct }
  return { status: 'adjust', changePct, delta, reason }
}
