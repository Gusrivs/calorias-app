import { useState } from 'react'
import FoodPicker from '../components/FoodPicker'
import { dayLabel } from '../lib/dates'
import { db, newId } from '../lib/db'
import { MEALS, type MealId, type Settings } from '../types'

export default function Add({ date, meal, settings }: { date: string; meal: MealId; settings: Settings }) {
  const [current, setCurrent] = useState<MealId>(MEALS.some((m) => m.id === meal) ? meal : 'desayuno')
  const [added, setAdded] = useState('')

  return (
    <main className="full">
      <header className="row">
        <a className="button ghost" href="#/hoy">
          ‹ Listo
        </a>
        <span className="muted">{dayLabel(date)}</span>
      </header>
      <div className="chips">
        {MEALS.map((m) => (
          <button key={m.id} className={m.id === current ? 'chip on' : 'chip'} onClick={() => setCurrent(m.id)}>
            {m.label}
          </button>
        ))}
      </div>
      {added && (
        <p className="toast" role="status">
          ✓ {added}
        </p>
      )}
      <FoodPicker
        settings={settings}
        confirmLabel="Agregar"
        canSaveDish
        onPick={async (items) => {
          const now = Date.now()
          await db.log.bulkAdd(items.map((item, i) => ({ ...item, id: newId(), date, meal: current, createdAt: now + i })))
          setAdded(items.length === 1 ? `${items[0].name} agregado` : `${items.length} alimentos agregados`)
        }}
      />
    </main>
  )
}
