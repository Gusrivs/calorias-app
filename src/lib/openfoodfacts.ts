import type { Food, Macros, Portion } from '../types'

export type Lookup =
  | { status: 'found'; food: Food }
  | { status: 'incomplete'; name: string; barcode: string }
  | { status: 'not-found'; barcode: string }

const num = (v: unknown): number | undefined => {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : undefined
}

export function parseProduct(barcode: string, json: any): Lookup {
  const p = json?.product
  if (!p || json?.status === 0) return { status: 'not-found', barcode }
  const name: string = p.product_name_es || p.product_name || 'Producto sin nombre'
  const n = p.nutriments ?? {}
  const kj = num(n['energy_100g'])
  const values = {
    kcal: num(n['energy-kcal_100g']) ?? (kj === undefined ? undefined : kj / 4.184),
    protein: num(n['proteins_100g']),
    carbs: num(n['carbohydrates_100g']),
    fat: num(n['fat_100g']),
  }
  if (Object.values(values).some((v) => v === undefined)) return { status: 'incomplete', name, barcode }

  const portions: Portion[] = []
  const serving = num(p.serving_quantity)
  if (serving) portions.push({ label: `1 porción${p.serving_size ? ` (${p.serving_size})` : ''}`, grams: serving })
  return {
    status: 'found',
    food: {
      id: `off:${barcode}`,
      barcode,
      name,
      brand: p.brands || undefined,
      category: 'Empacados',
      per100: values as Macros,
      portions,
      source: 'Open Food Facts',
      sourceId: barcode,
    },
  }
}

export async function fetchProduct(barcode: string): Promise<Lookup> {
  const fields = 'product_name,product_name_es,brands,nutriments,serving_size,serving_quantity'
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json?fields=${fields}&app_name=mi-dieta`
  const res = await fetch(url)
  if (res.status === 404) return { status: 'not-found', barcode }
  if (!res.ok) throw new Error(`Open Food Facts respondió ${res.status}`)
  return parseProduct(barcode, await res.json())
}
