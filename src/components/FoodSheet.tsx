import { useState } from 'react'
import { makeItem } from '../lib/nutrition'
import type { Food, Item } from '../types'
import { MacroLine, NumberField, parseNum, Sheet } from './ui'

const GRAMS = { label: 'gramos', grams: 1 }

type Props = {
  food: Food
  initial?: { grams: number; portionLabel: string }
  confirmLabel: string
  onConfirm: (item: Item) => void
  onClose: () => void
  favorite?: boolean
  onToggleFavorite?: () => void
  onDelete?: () => void
}

/** Portion picker: household measure × quantity, or plain grams. */
export default function FoodSheet({ food, initial, confirmLabel, onConfirm, onClose, favorite, onToggleFavorite, onDelete }: Props) {
  const options = [...food.portions, GRAMS]
  // Reopen an entry in the measure it was logged with, when that measure still exists.
  const found = initial ? food.portions.findIndex((p) => initial.portionLabel.split(' × ')[1] === p.label) : -1
  const [index, setIndex] = useState(initial ? (found >= 0 ? found : options.length - 1) : 0)
  const [qty, setQty] = useState(() => {
    if (initial) {
      const unit = options[found >= 0 ? found : options.length - 1].grams
      return String(Math.round((initial.grams / unit) * 100) / 100)
    }
    return food.portions.length ? '1' : '100'
  })

  const portion = options[index]
  const isGrams = portion === GRAMS
  const n = parseNum(qty)
  const grams = (n ?? 0) * portion.grams
  const label = isGrams ? `${Math.round(grams)} g` : `${n} × ${portion.label}`
  const item = makeItem(food, grams, label)
  const step = isGrams ? 10 : 0.5

  return (
    <Sheet title={food.name} onClose={onClose}>
      <p className="muted small">
        {food.brand ? `${food.brand} · ` : ''}
        {food.estimate ? 'Valores estimados · ' : ''}
        {food.source}
      </p>
      <div className="chips">
        {options.map((p, i) => (
          <button
            key={p.label}
            className={i === index ? 'chip on' : 'chip'}
            onClick={() => {
              setIndex(i)
              setQty(p === GRAMS ? String(Math.round(grams || 100)) : '1')
            }}
          >
            {p === GRAMS ? 'gramos' : `${p.label} · ${Math.round(p.grams)} g`}
          </button>
        ))}
      </div>
      <div className="stepper">
        <button onClick={() => setQty(String(Math.max(0, (n ?? 0) - step)))} aria-label="Menos">
          −
        </button>
        <NumberField label={isGrams ? 'Gramos' : 'Cantidad'} value={qty} onChange={setQty} />
        <button onClick={() => setQty(String((n ?? 0) + step))} aria-label="Más">
          +
        </button>
      </div>
      <p className="preview">
        <MacroLine m={item.macros} />
      </p>
      <button className="primary" disabled={!grams} onClick={() => onConfirm(item)}>
        {confirmLabel}
      </button>
      <div className="row">
        {onToggleFavorite && (
          <button className="ghost" onClick={onToggleFavorite}>
            {favorite ? '★ En favoritos' : '☆ Favorito'}
          </button>
        )}
        {onDelete && (
          <button className="ghost danger" onClick={onDelete}>
            Borrar
          </button>
        )}
      </div>
    </Sheet>
  )
}
