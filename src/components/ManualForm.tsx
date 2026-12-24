import { useState } from 'react'
import { db, newId } from '../lib/db'
import { scale } from '../lib/nutrition'
import type { Food } from '../types'
import { NumberField, parseNum } from './ui'

/** Saves a food typed from a label: values are given per portion. */
export default function ManualForm({ name = '', barcode, onSaved }: { name?: string; barcode?: string; onSaved: (f: Food) => void }) {
  const [v, setV] = useState({ name, grams: '100', kcal: '', protein: '', carbs: '', fat: '' })
  const set = (k: keyof typeof v) => (value: string) => setV((old) => ({ ...old, [k]: value }))
  const grams = parseNum(v.grams)
  const [kcal, protein, carbs, fat] = [v.kcal, v.protein, v.carbs, v.fat].map(parseNum)
  const valid = v.name.trim() !== '' && !!grams && [kcal, protein, carbs, fat].every((x) => x !== null)

  async function save() {
    const food: Food = {
      id: barcode ? `off:${barcode}` : `custom:${newId()}`,
      name: v.name.trim(),
      barcode,
      category: 'Mis alimentos',
      per100: scale({ kcal: kcal!, protein: protein!, carbs: carbs!, fat: fat! }, (100 * 100) / grams!),
      portions: [{ label: '1 porción', grams: grams! }],
      source: 'Manual',
    }
    await db.foods.put(food)
    onSaved(food)
  }

  return (
    <div className="card">
      <label className="field">
        <span>Nombre</span>
        <span className="input">
          <input value={v.name} onChange={(e) => set('name')(e.target.value)} />
        </span>
      </label>
      <div className="grid2">
        <NumberField label="Peso de 1 porción" value={v.grams} onChange={set('grams')} suffix="g" />
        <NumberField label="Calorías" value={v.kcal} onChange={set('kcal')} suffix="kcal" />
        <NumberField label="Proteína" value={v.protein} onChange={set('protein')} suffix="g" />
        <NumberField label="Carbohidratos" value={v.carbs} onChange={set('carbs')} suffix="g" />
        <NumberField label="Grasa" value={v.fat} onChange={set('fat')} suffix="g" />
      </div>
      <button className="primary" disabled={!valid} onClick={save}>
        Guardar alimento
      </button>
    </div>
  )
}
