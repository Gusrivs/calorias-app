import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { addDays } from '../src/lib/dates'
import { db, exportData, importData, parseBackup, saveSettings } from '../src/lib/db'
import { adjustTargets, recipeToFood, scale, suggestTargets, weightTrend } from '../src/lib/nutrition'
import { parseProduct } from '../src/lib/openfoodfacts'

const TODAY = '2026-12-24'
const days = (from: number, kg: number) => [0, 2, 4].map((i) => ({ date: addDays(TODAY, from + i), kg }))

describe('metas', () => {
  it('calcula las metas para bajar grasa', () => {
    expect(suggestTargets(2000, 90, 'bajar')).toEqual({ kcal: 1650, protein: 145, carbs: 144, fat: 55 })
  })
  it('no baja del mínimo', () => {
    expect(suggestTargets(1600, 60, 'bajar').kcal).toBe(1500)
  })
  it('ajusta solo calorías y carbohidratos', () => {
    expect(adjustTargets({ kcal: 1725, protein: 150, carbs: 158, fat: 55 }, -125)).toEqual({
      kcal: 1600, protein: 150, carbs: 127, fat: 55,
    })
  })
})

describe('tendencia de peso', () => {
  const trend = (prev: number, last: number, changed = '2026-01-01') =>
    weightTrend([...days(-13, prev), ...days(-6, last)], TODAY, 'bajar', 1725, changed)

  it('pide más datos', () => {
    expect(weightTrend(days(-6, 90), TODAY, 'bajar', 1725, '2026-01-01').status).toBe('insufficient')
  })
  it('sugiere bajar calorías si el peso no se mueve', () => {
    expect(trend(92, 92)).toMatchObject({ status: 'adjust', delta: -125 })
  })
  it('sugiere subir si baja demasiado rápido', () => {
    expect(trend(92, 90.5)).toMatchObject({ status: 'adjust', delta: 125 })
  })
  it('deja las metas si el ritmo es bueno', () => {
    expect(trend(92, 91.6).status).toBe('ok')
  })
  it('espera dos semanas después de un cambio', () => {
    expect(trend(92, 92, addDays(TODAY, -3)).status).toBe('wait')
  })
})

describe('recetas', () => {
  it('divide el total entre las porciones', () => {
    const item = (grams: number, kcal: number) => ({
      name: 'x', grams, portionLabel: 'g', macros: { kcal, protein: 8, carbs: 40, fat: 4 },
    })
    const food = recipeToFood({ id: '1', name: 'Postre', servings: 8, createdAt: 0, items: [item(600, 1200), item(200, 400)] })
    const serving = scale(food.per100, food.portions[0].grams)
    expect(food.portions[0].grams).toBe(100)
    expect(serving.kcal).toBeCloseTo(200)
    expect(serving.protein).toBeCloseTo(2)
  })
})

describe('Open Food Facts', () => {
  const nutriments = { 'energy-kcal_100g': 380, proteins_100g: 8, carbohydrates_100g: 80, fat_100g: '3' }
  it('lee un producto completo', () => {
    const r = parseProduct('123', { status: 1, product: { product_name: 'Cereal', serving_quantity: '30', nutriments } })
    expect(r).toMatchObject({ status: 'found', food: { per100: { kcal: 380, fat: 3 }, portions: [{ grams: 30 }] } })
  })
  it('no inventa los datos que faltan', () => {
    const r = parseProduct('123', { product: { product_name: 'Galleta', nutriments: { 'energy-kcal_100g': 400 } } })
    expect(r.status).toBe('incomplete')
  })
  it('reconoce que no existe', () => {
    expect(parseProduct('123', { status: 0 }).status).toBe('not-found')
  })
})

describe('respaldo', () => {
  it('exporta e importa los mismos datos', async () => {
    await saveSettings({ maintenance: 2000, weightKg: 90, goal: 'bajar', targets: { kcal: 1650, protein: 145, carbs: 150, fat: 55 }, targetsChangedAt: TODAY, favorites: ['a'] })
    await db.weights.put({ date: TODAY, kg: 90 })
    await db.log.add({ id: '1', date: TODAY, meal: 'cena', createdAt: 1, name: 'Pupusa', grams: 100, portionLabel: '1', macros: { kcal: 1, protein: 1, carbs: 1, fat: 1 } })
    const text = JSON.stringify(await exportData())
    await db.log.clear()
    await db.weights.clear()
    await importData(parseBackup(text))
    expect(await db.log.count()).toBe(1)
    expect((await db.weights.get(TODAY))?.kg).toBe(90)
  })
  it('acepta un respaldo anterior, sin ejercicios', async () => {
    const v1 = parseBackup(JSON.stringify({ app: 'mi-dieta', version: 1, log: [], foods: [], recipes: [], weights: [] }))
    expect(v1.workouts).toEqual([])
    await importData(v1)
    expect(await db.workouts.count()).toBe(0)
  })
  it('incluye los ejercicios', async () => {
    await db.workouts.add({ id: 'w', date: TODAY, type: 'hiit', name: 'HIIT', minutes: 20, intensity: 'moderada', percent: 80, weightKg: 80, kcal: 123, createdAt: 1 })
    const text = JSON.stringify(await exportData())
    await db.workouts.clear()
    await importData(parseBackup(text))
    expect((await db.workouts.get('w'))?.kcal).toBe(123)
  })
  it('rechaza archivos ajenos o dañados', () => {
    expect(() => parseBackup('no es json')).toThrow()
    expect(() => parseBackup('{"app":"otra"}')).toThrow()
    expect(() => parseBackup(JSON.stringify({ app: 'mi-dieta', version: 1, log: [{ id: '1' }], foods: [], recipes: [], weights: [] }))).toThrow()
  })
})
