import type { Food, Portion } from '../types'
import { scale, sum } from '../lib/nutrition'

/** A prepared dish estimated from its ingredients. yieldGrams is the cooked weight. */
export type Dish = {
  id: string
  name: string
  category: string
  ingredients: { foodId: string; grams: number }[]
  yieldGrams: number
  portions: Portion[]
  aliases?: string[]
}

export function dishToFood(dish: Dish, foods: Food[]): Food {
  const total = sum(
    dish.ingredients.map((i) => {
      const food = foods.find((f) => f.id === i.foodId)
      if (!food) throw new Error(`${dish.id}: falta el ingrediente ${i.foodId}`)
      return scale(food.per100, i.grams)
    }),
  )
  return {
    id: dish.id,
    name: dish.name,
    category: dish.category,
    per100: scale(total, (100 * 100) / dish.yieldGrams),
    portions: dish.portions,
    aliases: dish.aliases,
    source: 'Receta estimada',
    estimate: true,
  }
}

export const DISHES: Dish[] = []
