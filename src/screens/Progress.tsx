import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { fmt, NumberField, parseNum } from '../components/ui'
import WeightChart from '../components/WeightChart'
import { addDays, dayLabel, todayISO } from '../lib/dates'
import { db, saveSettings } from '../lib/db'
import { adjustTargets, sum, weightTrend } from '../lib/nutrition'
import type { Settings } from '../types'

export default function Progress({ settings }: { settings: Settings }) {
  const weights = useLiveQuery(() => db.weights.orderBy('date').toArray(), []) ?? []
  const week = useLiveQuery(() => db.log.where('date').between(addDays(todayISO(), -6), todayISO(), true, true).toArray(), []) ?? []
  const workouts = useLiveQuery(() => db.workouts.where('date').between(addDays(todayISO(), -6), todayISO(), true, true).toArray(), []) ?? []
  const [kg, setKg] = useState('')
  const [date, setDate] = useState(todayISO)
  const n = parseNum(kg)
  const trend = weightTrend(weights, todayISO(), settings.goal, settings.targets.kcal, settings.targetsChangedAt)
  const loggedDays = new Set(week.map((e) => e.date)).size
  const average = loggedDays ? sum(week.map((e) => e.macros)) : null

  return (
    <>
      <h1>Progreso</h1>
      <div className="card">
        <h3>Registrar peso</h3>
        <div className="grid2">
          <NumberField label="Peso" suffix="kg" value={kg} onChange={setKg} />
          <label className="field">
            <span>Fecha</span>
            <span className="input">
              <input type="date" value={date} max={todayISO()} onChange={(e) => setDate(e.target.value)} />
            </span>
          </label>
        </div>
        <button
          className="primary"
          disabled={!n || n < 30 || n > 300 || !date}
          onClick={async () => {
            await db.weights.put({ date, kg: n! })
            setKg('')
          }}
        >
          Guardar peso
        </button>
        <p className="muted small">Pésate en ayunas, idealmente 3 o más veces por semana. Si tienes libras, divide entre 2.2.</p>
      </div>

      {weights.length > 0 && (
        <div className="card">
          <WeightChart weights={weights.slice(-60)} />
          <details>
            <summary>Ver tabla</summary>
            <ul className="list">
              {[...weights].reverse().map((w) => (
                <li key={w.date} className="row">
                  <span>{dayLabel(w.date)}</span>
                  <span>{w.kg.toFixed(1)} kg</span>
                  <button className="ghost danger" aria-label={`Borrar peso del ${w.date}`} onClick={() => db.weights.delete(w.date)}>
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          </details>
        </div>
      )}

      <div className="card">
        <h3>Tu ritmo</h3>
        {trend.status === 'insufficient' ? (
          <p className="muted">Con al menos 3 pesajes en cada una de las últimas 2 semanas te digo si conviene ajustar.</p>
        ) : (
          <>
            <p>
              Cambio semanal: {trend.changePct > 0 ? '+' : ''}
              {trend.changePct.toFixed(2)} %
            </p>
            {trend.status === 'ok' && <p className="muted">Vas bien. Mantén tus metas.</p>}
            {trend.status === 'wait' && <p className="muted">Cambiaste tus metas hace poco. Espera 2 semanas antes de ajustar.</p>}
            {trend.status === 'adjust' && (
              <>
                <p>
                  {trend.reason} Sugiero {trend.delta > 0 ? '+' : '−'}
                  {Math.abs(trend.delta)} kcal al día.
                </p>
                <button
                  className="secondary"
                  onClick={() =>
                    saveSettings({ ...settings, targets: adjustTargets(settings.targets, trend.delta), targetsChangedAt: todayISO() })
                  }
                >
                  Aplicar
                </button>
              </>
            )}
          </>
        )}
      </div>

      <div className="card">
        <h3>Últimos 7 días</h3>
        {average ? (
          <p>
            Promedio de {loggedDays} {loggedDays === 1 ? 'día registrado' : 'días registrados'}: {fmt(average.kcal / loggedDays)} kcal y{' '}
            {fmt(average.protein / loggedDays)} g de proteína.
          </p>
        ) : (
          <p className="muted">Todavía no hay comidas registradas.</p>
        )}
      </div>

      <div className="card">
        <h3>Ejercicio, últimos 7 días</h3>
        {workouts.length ? (
          <p>
            {workouts.length} {workouts.length === 1 ? 'sesión' : 'sesiones'} · {fmt(workouts.reduce((a, w) => a + w.minutes, 0))} min · ≈{' '}
            {fmt(workouts.reduce((a, w) => a + w.kcal, 0))} kcal
          </p>
        ) : (
          <p className="muted">Todavía no hay sesiones registradas.</p>
        )}
      </div>
    </>
  )
}
