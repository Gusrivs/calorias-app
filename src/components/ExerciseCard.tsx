import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { db } from '../lib/db'
import type { Workout } from '../types'
import { fmt, Sheet } from './ui'

const summary = (w: Workout) =>
  `${fmt(w.minutes)} min${w.percent === undefined ? '' : ` · ${fmt(w.percent)} %`} · ≈ ${fmt(w.kcal)} kcal`

export default function ExerciseCard({ date }: { date: string }) {
  const workouts = useLiveQuery(() => db.workouts.where('date').equals(date).sortBy('createdAt'), [date]) ?? []
  const [open, setOpen] = useState<Workout | null>(null)

  return (
    <section className="card">
      <header className="row">
        <h2>Ejercicio</h2>
        <span className="muted small">≈ {fmt(workouts.reduce((a, w) => a + w.kcal, 0))} kcal</span>
      </header>
      <ul className="list">
        {workouts.map((w) => (
          <li key={w.id}>
            <button onClick={() => setOpen(w)}>
              <span>{w.name}</span>
              <span className="muted small">{summary(w)}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="row">
        <a className="button secondary" href="#/ejercicio">
          + Registrar
        </a>
      </div>

      {open && (
        <Sheet title={open.name} onClose={() => setOpen(null)}>
          <p className="muted">
            {summary(open)} · {open.intensity}
          </p>
          {open.exercises?.map((e, i) => (
            <div key={i}>
              <h3>{e.name}</h3>
              <ul className="plain small">
                {e.sets.map((s, n) => (
                  <li key={n}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
          <button
            className="ghost danger"
            onClick={() => {
              db.workouts.delete(open.id)
              setOpen(null)
            }}
          >
            Borrar sesión
          </button>
        </Sheet>
      )}
    </section>
  )
}
