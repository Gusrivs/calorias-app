import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import ExerciseCard from '../components/ExerciseCard'
import FoodSheet from '../components/FoodSheet'
import { fmt, MacroLine, Sheet } from '../components/ui'
import { useCatalog } from '../lib/catalog'
import { addDays, dayLabel, todayISO } from '../lib/dates'
import { db, newId } from '../lib/db'
import { scale, sum } from '../lib/nutrition'
import { MEALS, type Food, type LogEntry, type MealId, type Settings } from '../types'

export default function Today({ date, setDate, settings }: { date: string; setDate: (d: string) => void; settings: Settings }) {
  const entries = useLiveQuery(() => db.log.where('date').equals(date).sortBy('createdAt'), [date]) ?? []
  const catalog = useCatalog()
  const [editing, setEditing] = useState<LogEntry | null>(null)
  const [saving, setSaving] = useState<MealId | null>(null)

  const total = sum(entries.map((e) => e.macros))
  const t = settings.targets
  const left = t.kcal - total.kcal
  const ring = Math.min(1, total.kcal / t.kcal)

  // Deleted or unknown foods can still be edited: rebuild them from the saved entry.
  const foodFor = (e: LogEntry): Food =>
    catalog.find((f) => f.id === e.foodId) ?? {
      id: e.foodId ?? e.id,
      name: e.name,
      category: '',
      per100: scale(e.macros, (100 * 100) / (e.grams || 1)),
      portions: [],
      source: 'Registro guardado',
      estimate: e.estimate,
    }

  return (
    <>
      <header className="row daybar">
        <button className="ghost" onClick={() => setDate(addDays(date, -1))} aria-label="Día anterior">
          ‹
        </button>
        <h1>{dayLabel(date)}</h1>
        <button className="ghost" disabled={date >= todayISO()} onClick={() => setDate(addDays(date, 1))} aria-label="Día siguiente">
          ›
        </button>
      </header>

      <div className="card summary">
        <div className="ring">
          <svg viewBox="0 0 120 120" aria-hidden>
            <circle cx="60" cy="60" r="52" className="track" />
            <circle cx="60" cy="60" r="52" className={left < 0 ? 'fill over' : 'fill'} strokeDasharray={`${ring * 326.7} 326.7`} />
          </svg>
          <div>
            <strong>{fmt(Math.abs(left))}</strong>
            <span>{left < 0 ? '⚠ kcal de más' : 'kcal restantes'}</span>
          </div>
        </div>
        <p className="muted small">
          {fmt(total.kcal)} de {fmt(t.kcal)} kcal
        </p>
        <Meter label="Proteína" value={total.protein} goal={t.protein} />
        <Meter label="Carbohidratos" value={total.carbs} goal={t.carbs} />
        <Meter label="Grasa" value={total.fat} goal={t.fat} />
      </div>

      {MEALS.map((meal) => {
        const items = entries.filter((e) => e.meal === meal.id)
        return (
          <section className="card" key={meal.id}>
            <header className="row">
              <h2>{meal.label}</h2>
              <span className="muted small">{fmt(sum(items.map((i) => i.macros)).kcal)} kcal</span>
            </header>
            <ul className="list">
              {items.map((e) => (
                <li key={e.id}>
                  <button onClick={() => setEditing(e)}>
                    <span>
                      {e.name} <em className="muted">· {e.portionLabel}</em>
                    </span>
                    <MacroLine m={e.macros} />
                  </button>
                </li>
              ))}
            </ul>
            <div className="row">
              <a className="button secondary" href={`#/agregar/${meal.id}`}>
                + Agregar
              </a>
              {items.length > 1 && (
                <button className="ghost" onClick={() => setSaving(meal.id)}>
                  Guardar como plato
                </button>
              )}
            </div>
          </section>
        )
      })}

      <ExerciseCard date={date} />

      {editing && (
        <FoodSheet
          food={foodFor(editing)}
          initial={editing}
          confirmLabel="Guardar cambios"
          onClose={() => setEditing(null)}
          onDelete={() => {
            db.log.delete(editing.id)
            setEditing(null)
          }}
          onConfirm={(item) => {
            db.log.put({ ...editing, ...item, name: editing.name })
            setEditing(null)
          }}
        />
      )}

      {saving && (
        <SaveDish
          onClose={() => setSaving(null)}
          onSave={async (name) => {
            const items = entries
              .filter((e) => e.meal === saving)
              .map(({ id, date, meal, createdAt, ...item }) => item)
            await db.recipes.add({ id: newId(), name, servings: 1, items, createdAt: Date.now() })
            setSaving(null)
          }}
        />
      )}
    </>
  )
}

function Meter({ label, value, goal }: { label: string; value: number; goal: number }) {
  return (
    <div className="meter">
      <div className="row small">
        <span>{label}</span>
        <span className="muted">
          {fmt(value)} / {fmt(goal)} g
        </span>
      </div>
      <div className="bar">
        <i style={{ width: `${Math.min(100, goal ? (value / goal) * 100 : 0)}%` }} />
      </div>
    </div>
  )
}

function SaveDish({ onSave, onClose }: { onSave: (name: string) => void; onClose: () => void }) {
  const [name, setName] = useState('')
  return (
    <Sheet title="Guardar como plato" onClose={onClose}>
      <input className="search" placeholder="Ej. Mi desayuno" value={name} onChange={(e) => setName(e.target.value)} />
      <button className="primary" disabled={!name.trim()} onClick={() => onSave(name.trim())}>
        Guardar
      </button>
    </Sheet>
  )
}
