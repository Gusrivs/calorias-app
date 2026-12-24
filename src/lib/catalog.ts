import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { DISHES, dishToFood } from '../data/dishes'
import base from '../data/foods.json'
import type { Food } from '../types'
import { db } from './db'
import { recipeToFood } from './nutrition'

const BASE = base as Food[]
export const BUILTIN: Food[] = [...BASE, ...DISHES.map((d) => dishToFood(d, BASE))]

export const normalize = (s: string) =>
  s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()

/** Every word of the query must appear; names that start with it come first. */
export function searchFoods(foods: Food[], query: string, limit = 40): Food[] {
  const q = normalize(query)
  if (!q) return []
  const words = q.split(/\s+/)
  return foods
    .map((food) => {
      const text = normalize([food.name, food.brand ?? '', ...(food.aliases ?? [])].join(' '))
      if (!words.every((w) => text.includes(w))) return null
      return { food, rank: normalize(food.name).startsWith(q) ? 0 : 1 }
    })
    .filter((x) => x !== null)
    .sort((a, b) => a.rank - b.rank || a.food.name.localeCompare(b.food.name, 'es'))
    .slice(0, limit)
    .map((x) => x.food)
}

export function useCatalog(): Food[] {
  const custom = useLiveQuery(() => db.foods.toArray(), [])
  const recipes = useLiveQuery(() => db.recipes.toArray(), [])
  return useMemo(
    () => [...(recipes ?? []).map(recipeToFood), ...(custom ?? []), ...BUILTIN],
    [custom, recipes],
  )
}
