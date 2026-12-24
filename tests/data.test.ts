import { describe, expect, it } from 'vitest'
import { MENU } from '../src/data/menu'
import { BUILTIN, searchFoods } from '../src/lib/catalog'
import { makeItem, sum } from '../src/lib/nutrition'
import { MEALS } from '../src/types'

const byId = new Map(BUILTIN.map((f) => [f.id, f]))

describe('alimentos', () => {
  it('tienen ids únicos, fuente y porciones', () => {
    expect(byId.size).toBe(BUILTIN.length)
    for (const f of BUILTIN) {
      expect(f.source, f.name).toBeTruthy()
      expect(f.portions.length, f.name).toBeGreaterThan(0)
      for (const p of f.portions) expect(p.grams, f.name).toBeGreaterThan(0)
    }
  })
  it('tienen calorías coherentes con sus macros', () => {
    for (const { name, per100: m } of BUILTIN) {
      const fromMacros = 4 * m.protein + 4 * m.carbs + 9 * m.fat
      expect(Math.abs(fromMacros - m.kcal), name).toBeLessThanOrEqual(Math.max(25, 0.18 * m.kcal))
    }
  })
  it('marcan como estimados los platos preparados', () => {
    expect(BUILTIN.filter((f) => f.id.startsWith('dish:')).every((f) => f.estimate)).toBe(true)
  })
  it('se encuentran sin tildes y por otro nombre', () => {
    expect(searchFoods(BUILTIN, 'platano').length).toBeGreaterThan(0)
    expect(searchFoods(BUILTIN, 'refritos')[0].name).toBe('Frijoles volteados')
    expect(searchFoods(BUILTIN, 'pupusa').filter((f) => f.name.startsWith('Pupusa'))).toHaveLength(3)
  })
})

describe('menú semanal', () => {
  it('tiene 7 días con las 4 comidas', () => {
    expect(MENU).toHaveLength(7)
    for (const d of MENU) for (const m of MEALS) expect(d.meals[m.id].items.length, `${d.name} ${m.id}`).toBeGreaterThan(0)
  })
  it.each(MENU)('$name queda cerca de las metas', (day) => {
    const total = sum(
      MEALS.flatMap((m) =>
        day.meals[m.id].items.map((i) => {
          const food = byId.get(i.foodId)
          expect(food, i.foodId).toBeDefined()
          return makeItem(food!, i.grams, i.label).macros
        }),
      ),
    )
    expect(Math.abs(total.kcal - 1725)).toBeLessThanOrEqual(60)
    expect(total.protein).toBeGreaterThanOrEqual(140)
    expect(total.fat).toBeLessThanOrEqual(65)
  })
})
