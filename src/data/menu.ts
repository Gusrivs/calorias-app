import type { MealId } from '../types'

export type MenuMeal = { title: string; items: { foodId: string; grams: number; label: string }[] }
export type MenuDay = { name: string; meals: Record<MealId, MenuMeal> }

export const MENU: MenuDay[] = []
