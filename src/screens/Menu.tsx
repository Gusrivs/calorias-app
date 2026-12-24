import { useState } from 'react'
import { fmt, MacroLine } from '../components/ui'
import { MENU, type MenuMeal } from '../data/menu'
import { BUILTIN } from '../lib/catalog'
import { dayLabel } from '../lib/dates'
import { db, newId } from '../lib/db'
import { makeItem, sum } from '../lib/nutrition'
import { MEALS, type MealId, type Settings } from '../types'

const itemsOf = (meal: MenuMeal) =>
  meal.items.map((i) => makeItem(BUILTIN.find((f) => f.id === i.foodId)!, i.grams, i.label))

export default function MenuScreen({ date, settings }: { date: string; settings: Settings }) {
  const [day, setDay] = useState(() => (new Date().getDay() + 6) % 7) // Monday first
  const [logged, setLogged] = useState('')
  const menu = MENU[day]
  if (!menu) return <p className="muted">El menú semanal aún no está cargado.</p>

  const total = sum(MEALS.flatMap((m) => itemsOf(menu.meals[m.id]).map((i) => i.macros)))

  async function log(meal: MealId) {
    const now = Date.now()
    const items = itemsOf(menu.meals[meal])
    await db.log.bulkAdd(items.map((item, i) => ({ ...item, id: newId(), date, meal, createdAt: now + i })))
    setLogged(`${day}-${meal}-${date}`)
  }

  return (
    <>
      <h1>Menú sugerido</h1>
      <div className="chips">
        {MENU.map((d, i) => (
          <button key={d.name} className={i === day ? 'chip on' : 'chip'} onClick={() => setDay(i)}>
            {d.name}
          </button>
        ))}
      </div>
      <div className="card">
        <MacroLine m={total} />
        <p className="muted small">
          Tu meta: {fmt(settings.targets.kcal)} kcal · P {fmt(settings.targets.protein)} · C {fmt(settings.targets.carbs)} · G{' '}
          {fmt(settings.targets.fat)}
        </p>
      </div>
      {MEALS.map((m) => {
        const meal = menu.meals[m.id]
        const items = itemsOf(meal)
        return (
          <section className="card" key={m.id}>
            <h2>{m.label}</h2>
            <p>{meal.title}</p>
            <ul className="plain">
              {items.map((i, index) => (
                <li key={index}>
                  {i.name} <em className="muted">· {i.portionLabel}</em>
                  {i.estimate && <em className="muted"> · estimado</em>}
                </li>
              ))}
            </ul>
            <MacroLine m={sum(items.map((i) => i.macros))} />
            <button className="secondary" onClick={() => log(m.id)}>
              {logged === `${day}-${m.id}-${date}` ? '✓ Registrado' : `Registrar en ${dayLabel(date).toLowerCase()}`}
            </button>
          </section>
        )
      })}
    </>
  )
}
