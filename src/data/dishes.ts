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

export const DISHES: Dish[] = [
  { id: 'dish:pupusa-revuelta', name: 'Pupusa revuelta', category: 'Antojitos y postres', yieldGrams: 115, ingredients: [{ foodId: 'incap:13055', grams: 75 }, { foodId: 'incap:4024', grams: 20 }, { foodId: 'incap:1043', grams: 20 }, { foodId: 'incap:9035', grams: 10 }, { foodId: 'incap:16009', grams: 2 }], portions: [{ label: 'unidad', grams: 115 }] },
  { id: 'dish:pupusa-frijol-queso', name: 'Pupusa de frijol con queso', category: 'Antojitos y postres', yieldGrams: 115, ingredients: [{ foodId: 'incap:13055', grams: 75 }, { foodId: 'incap:9035', grams: 30 }, { foodId: 'incap:1043', grams: 20 }, { foodId: 'incap:16009', grams: 3 }], portions: [{ label: 'unidad', grams: 115 }] },
  { id: 'dish:pupusa-queso-loroco', name: 'Pupusa de queso con loroco', category: 'Antojitos y postres', yieldGrams: 110, ingredients: [{ foodId: 'incap:13055', grams: 75 }, { foodId: 'incap:1043', grams: 35 }, { foodId: 'incap:11108', grams: 8 }, { foodId: 'incap:16009', grams: 2 }], portions: [{ label: 'unidad', grams: 110 }] },
  { id: 'dish:curtido', name: 'Curtido', category: 'Comida casera', yieldGrams: 100, ingredients: [{ foodId: 'incap:11150', grams: 75 }, { foodId: 'incap:11170', grams: 20 }, { foodId: 'incap:11036', grams: 8 }], portions: [{ label: 'porción', grams: 60 }, { label: 'taza', grams: 130 }] },
  { id: 'dish:frijoles-volteados', name: 'Frijoles volteados', category: 'Comida casera', yieldGrams: 90, ingredients: [{ foodId: 'incap:9035', grams: 100 }, { foodId: 'incap:16009', grams: 7 }, { foodId: 'incap:11036', grams: 5 }], portions: [{ label: 'cucharada', grams: 25 }, { label: 'porción', grams: 90 }], aliases: ['fritos', 'refritos', 'licuados'] },
  { id: 'dish:casamiento', name: 'Casamiento', category: 'Comida casera', yieldGrams: 145, ingredients: [{ foodId: 'usda:168878', grams: 80 }, { foodId: 'incap:9035', grams: 60 }, { foodId: 'incap:16009', grams: 4 }, { foodId: 'incap:11036', grams: 5 }], portions: [{ label: 'taza', grams: 180 }], aliases: ['arroz con frijoles'] },
  { id: 'dish:arroz-guisado', name: 'Arroz guisado', category: 'Comida casera', yieldGrams: 112, ingredients: [{ foodId: 'usda:168878', grams: 100 }, { foodId: 'incap:16009', grams: 4 }, { foodId: 'incap:11157', grams: 8 }, { foodId: 'incap:11060', grams: 5 }], portions: [{ label: 'cucharada', grams: 18 }, { label: 'taza', grams: 170 }], aliases: ['arroz frito'] },
  { id: 'dish:huevos-picados', name: 'Huevos picados con tomate y cebolla', category: 'Comida casera', yieldGrams: 135, ingredients: [{ foodId: 'incap:2002', grams: 100 }, { foodId: 'incap:11157', grams: 30 }, { foodId: 'incap:11036', grams: 10 }, { foodId: 'incap:16009', grams: 5 }], portions: [{ label: 'porción', grams: 135 }], aliases: ['revueltos'] },
  { id: 'dish:platano-frito', name: 'Plátano frito', category: 'Comida casera', yieldGrams: 90, ingredients: [{ foodId: 'incap:12130', grams: 100 }, { foodId: 'incap:16009', grams: 8 }], portions: [{ label: 'rodaja', grams: 25 }, { label: 'porción', grams: 90 }], aliases: ['platanos'] },
  { id: 'dish:yuca-frita', name: 'Yuca frita', category: 'Antojitos y postres', yieldGrams: 90, ingredients: [{ foodId: 'incap:11167', grams: 100 }, { foodId: 'incap:16009', grams: 10 }], portions: [{ label: 'porción', grams: 150 }] },
  { id: 'dish:pollo-guisado', name: 'Pollo guisado (sin piel)', category: 'Comida casera', yieldGrams: 160, ingredients: [{ foodId: 'incap:3039', grams: 100 }, { foodId: 'incap:11157', grams: 40 }, { foodId: 'incap:11036', grams: 15 }, { foodId: 'incap:11060', grams: 10 }, { foodId: 'incap:16009', grams: 4 }], portions: [{ label: 'porción', grams: 190 }], aliases: ['pollo en salsa'] },
  { id: 'dish:carne-guisada', name: 'Carne de res guisada', category: 'Comida casera', yieldGrams: 190, ingredients: [{ foodId: 'incap:5024', grams: 100 }, { foodId: 'incap:11131', grams: 40 }, { foodId: 'incap:11157', grams: 40 }, { foodId: 'incap:11036', grams: 15 }, { foodId: 'incap:16009', grams: 4 }], portions: [{ label: 'porción', grams: 190 }], aliases: ['carne en salsa'] },
  { id: 'dish:carne-molida', name: 'Carne molida con verduras', category: 'Comida casera', yieldGrams: 165, ingredients: [{ foodId: 'usda:171794', grams: 100 }, { foodId: 'incap:11157', grams: 30 }, { foodId: 'incap:11170', grams: 20 }, { foodId: 'incap:11131', grams: 20 }, { foodId: 'incap:16009', grams: 2 }], portions: [{ label: 'porción', grams: 165 }], aliases: ['picadillo'] },
  { id: 'dish:sopa-gallina', name: 'Sopa de gallina (con pieza y arroz)', category: 'Comida casera', yieldGrams: 450, ingredients: [{ foodId: 'incap:3033', grams: 100 }, { foodId: 'incap:11131', grams: 50 }, { foodId: 'incap:11048', grams: 50 }, { foodId: 'incap:11170', grams: 30 }, { foodId: 'usda:168878', grams: 40 }], portions: [{ label: 'plato', grams: 450 }], aliases: ['sopa de pollo'] },
  { id: 'dish:sopa-res', name: 'Sopa de res', category: 'Comida casera', yieldGrams: 500, ingredients: [{ foodId: 'incap:5024', grams: 90 }, { foodId: 'incap:11167', grams: 50 }, { foodId: 'incap:11048', grams: 50 }, { foodId: 'incap:11150', grams: 50 }, { foodId: 'incap:11076', grams: 50 }], portions: [{ label: 'plato', grams: 500 }], aliases: ['cocido'] },
  { id: 'dish:avena-leche', name: 'Avena con leche', category: 'Comida casera', yieldGrams: 270, ingredients: [{ foodId: 'incap:13008', grams: 30 }, { foodId: 'incap:1010', grams: 240 }, { foodId: 'incap:15001', grams: 5 }], portions: [{ label: 'taza', grams: 270 }], aliases: ['mosh'] },
  { id: 'dish:tres-leches', name: 'Pastel tres leches (receta estimada)', category: 'Antojitos y postres', yieldGrams: 1500, ingredients: [{ foodId: 'incap:13039', grams: 125 }, { foodId: 'incap:2002', grams: 200 }, { foodId: 'incap:15001', grams: 150 }, { foodId: 'incap:1009', grams: 390 }, { foodId: 'incap:1014', grams: 360 }, { foodId: 'incap:1015', grams: 200 }, { foodId: 'incap:1001', grams: 200 }], portions: [{ label: 'porción', grams: 125 }], aliases: ['postre'] },
]
