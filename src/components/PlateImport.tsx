import { useState } from 'react'
import { db, newId } from '../lib/db'
import { parsePlate, type Plate } from '../lib/plate'
import type { Item } from '../types'
import { fmt, MacroLine } from './ui'

type Props = { canSaveDish?: boolean; onPick: (items: Item[]) => void }

/** Paste the JSON an AI gives for a photo of the plate, check it, add it. */
export default function PlateImport({ canSaveDish, onPick }: Props) {
  const [text, setText] = useState('')
  const [name, setName] = useState('')

  let plate: Plate | null = null
  let error = ''
  if (text.trim()) {
    try {
      plate = parsePlate(text)
    } catch (e) {
      error = (e as Error).message
    }
  }

  async function confirm(items: Item[]) {
    if (name.trim()) await db.recipes.add({ id: newId(), name: name.trim(), servings: 1, items, createdAt: Date.now() })
    onPick(items)
    setText('')
    setName('')
  }

  return (
    <>
      <label className="field">
        <span>Pega aquí el JSON de tu plato</span>
        <textarea className="search" rows={6} value={text} placeholder='{ "items": [ … ] }' onChange={(e) => setText(e.target.value)} />
      </label>
      {error && <p className="notice">{error}</p>}
      {plate && (
        <div className="card">
          <ul className="list">
            {plate.items.map((item, i) => (
              <li key={i} className="stack">
                <span>
                  {item.name} <em className="muted">· {item.portionLabel}</em>
                </span>
                <MacroLine m={item.macros} />
              </li>
            ))}
          </ul>
          <p>
            <strong>Total: {fmt(plate.total.kcal)} kcal</strong>
            <br />
            <span className="muted small">
              {fmt(plate.grams)} g · P {fmt(plate.total.protein)} · C {fmt(plate.total.carbs)} · G {fmt(plate.total.fat)}
            </span>
          </p>
          {plate.warnings.map((w) => (
            <p className="notice small" key={w}>
              ⚠ {w}
            </p>
          ))}
          {canSaveDish && (
            <label className="field">
              <span>Guardar también en Platos (opcional)</span>
              <span className="input">
                <input value={name} placeholder="Ej. Pollo guisado de casa" onChange={(e) => setName(e.target.value)} />
              </span>
            </label>
          )}
          <p className="muted small">Son valores estimados a partir de una foto. Puedes corregir los gramos después.</p>
          <button className="primary" onClick={() => confirm(plate!.items)}>
            {canSaveDish ? 'Agregar plato' : 'Agregar como ingredientes'}
          </button>
        </div>
      )}
    </>
  )
}
