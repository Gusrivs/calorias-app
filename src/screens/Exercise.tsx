import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { fmt, NumberField, parseNum } from '../components/ui'
import { dayLabel, todayISO } from '../lib/dates'
import { db, newId } from '../lib/db'
import { burned, currentWeight, MINUTES_PER_SET, parseHevy } from '../lib/exercise'
import type { Intensity, Settings, Workout, WorkoutType } from '../types'

const TYPES: { id: WorkoutType; label: string }[] = [
  { id: 'hiit', label: 'HIIT' },
  { id: 'eliptica', label: 'Elíptica' },
  { id: 'pesas', label: 'Gym' },
]

export default function Exercise({ date, settings, onSaved }: { date: string; settings: Settings; onSaved: (date: string) => void }) {
  const [type, setType] = useState<WorkoutType>('hiit')
  const history = useLiveQuery(() => db.workouts.toArray(), [])
  const weights = useLiveQuery(() => db.weights.toArray(), [])
  if (!history || !weights) return null

  const last = history.filter((w) => w.type === type).sort((a, b) => b.createdAt - a.createdAt)[0]

  return (
    <main className="full">
      <header className="row">
        <a className="button ghost" href="#/hoy">
          ‹ Volver
        </a>
        <span className="muted">{dayLabel(date)}</span>
      </header>
      <h1>Registrar ejercicio</h1>
      <div className="segmented">
        {TYPES.map((t) => (
          <button key={t.id} className={t.id === type ? 'on' : ''} onClick={() => setType(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      <Form key={type} type={type} date={date} last={last} history={history} weightKg={currentWeight(weights, settings.weightKg)} onSaved={onSaved} />
    </main>
  )
}

type FormProps = {
  type: WorkoutType
  date: string
  last?: Workout
  history: Workout[]
  weightKg: number
  onSaved: (date: string) => void
}

function Form({ type, date, last, history, weightKg, onSaved }: FormProps) {
  const isGym = type === 'pesas'
  const [text, setText] = useState('')
  const [name, setName] = useState(type === 'hiit' ? (last?.name ?? '') : '')
  const [minutes, setMinutes] = useState(!isGym && last ? String(last.minutes) : '')
  const [percent, setPercent] = useState('100')
  const [intensity, setIntensity] = useState<Intensity>(last?.intensity ?? 'moderada')
  const [day, setDay] = useState(date)

  const hevy = isGym ? parseHevy(text) : null
  const min = parseNum(minutes)
  const pct = type === 'hiit' ? parseNum(percent) : 100
  const valid = !!min && min <= 600 && !!pct && pct <= 100 && !!day && (!isGym || !!hevy)
  const kcal = valid ? burned(type, intensity, min, weightKg, pct) : 0
  const duplicate = hevy && history.some((w) => w.type === 'pesas' && w.date === day && w.name === hevy.name && w.time === hevy.time)

  function paste(value: string) {
    setText(value)
    const parsed = parseHevy(value)
    if (!parsed) return
    setMinutes(String(Math.round(parsed.setCount * MINUTES_PER_SET)))
    if (parsed.date) setDay(parsed.date)
  }

  async function save() {
    await db.workouts.add({
      id: newId(),
      date: day,
      type,
      name: hevy?.name ?? (type === 'hiit' ? name.trim() || 'HIIT' : 'Elíptica'),
      minutes: min!,
      intensity,
      percent: type === 'hiit' ? pct! : undefined,
      time: hevy?.time,
      exercises: hevy?.exercises,
      weightKg,
      kcal,
      createdAt: Date.now(),
    })
    onSaved(day)
  }

  return (
    <>
      {isGym && (
        <label className="field">
          <span>Pega aquí el texto de Hevy</span>
          <textarea className="search" rows={6} value={text} onChange={(e) => paste(e.target.value)} />
        </label>
      )}
      {isGym && text.trim() && !hevy && <p className="notice">No encontré series en ese texto. Copia el entrenamiento completo desde Hevy.</p>}
      {hevy && (
        <div className="card">
          <h3>{hevy.name}</h3>
          <p className="muted small">
            {hevy.exercises.length} {hevy.exercises.length === 1 ? 'ejercicio' : 'ejercicios'} · {hevy.setCount} series
          </p>
          <ul className="plain">
            {hevy.exercises.map((e, i) => (
              <li key={i}>
                {e.name} <em className="muted">· {e.sets.length} series</em>
              </li>
            ))}
          </ul>
        </div>
      )}
      {duplicate && <p className="notice">⚠ Ya registraste esta sesión. Si la guardas, quedará dos veces.</p>}

      {(!isGym || hevy) && (
        <div className="card">
          {type === 'hiit' && (
            <label className="field">
              <span>Nombre de la rutina (opcional)</span>
              <span className="input">
                <input value={name} placeholder="Ej. HIIT de YouTube" onChange={(e) => setName(e.target.value)} />
              </span>
            </label>
          )}
          <div className="grid2">
            <NumberField label={type === 'hiit' ? 'Duración del video' : 'Duración'} suffix="min" value={minutes} onChange={setMinutes} />
            {type === 'hiit' && <NumberField label="Completado" suffix="%" value={percent} onChange={setPercent} />}
            <label className="field">
              <span>Fecha</span>
              <span className="input">
                <input type="date" value={day} max={todayISO()} onChange={(e) => setDay(e.target.value)} />
              </span>
            </label>
          </div>
          {isGym && <p className="muted small">Hevy no incluye la duración: la estimé por las series. Cámbiala si sabes cuánto tardaste.</p>}
          <span className="muted small">Intensidad</span>
          <div className="segmented">
            {(['moderada', 'intensa'] as const).map((i) => (
              <button key={i} className={i === intensity ? 'on' : ''} onClick={() => setIntensity(i)}>
                {i === 'moderada' ? 'Moderada' : 'Intensa'}
              </button>
            ))}
          </div>
          {type === 'hiit' && <p className="muted small">“Intensa” es para rutinas tipo Tabata, con burpees y saltos a tope.</p>}
          <p className="preview">{valid ? `≈ ${fmt(kcal)} kcal quemadas` : 'Completa los datos.'}</p>
          <p className="muted small">Es una estimación con {fmt(weightKg)} kg de peso. No cambia tu meta de comida.</p>
          <button className="primary" disabled={!valid} onClick={save}>
            Guardar ejercicio
          </button>
        </div>
      )}
    </>
  )
}
