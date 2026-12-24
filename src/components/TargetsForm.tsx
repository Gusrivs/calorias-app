import { useState } from 'react'
import { todayISO } from '../lib/dates'
import { saveSettings } from '../lib/db'
import { suggestTargets } from '../lib/nutrition'
import type { Goal, Macros, Settings } from '../types'
import { NumberField, parseNum } from './ui'

const toText = (m: Macros) => ({ kcal: String(m.kcal), protein: String(m.protein), carbs: String(m.carbs), fat: String(m.fat) })
const EMPTY = { kcal: '', protein: '', carbs: '', fat: '' }

/** Used on first launch and in Ajustes. Targets are suggested, then editable. */
export default function TargetsForm({ settings, submitLabel, onSaved }: { settings?: Settings; submitLabel: string; onSaved?: () => void }) {
  const [maintenance, setMaintenance] = useState(settings ? String(settings.maintenance) : '')
  const [weight, setWeight] = useState(settings ? String(settings.weightKg) : '')
  const [goal, setGoal] = useState<Goal>(settings?.goal ?? 'bajar')
  const [targets, setTargets] = useState(settings ? toText(settings.targets) : EMPTY)

  const recalc = (m: string, w: string, g: Goal) => {
    const mn = parseNum(m)
    const wn = parseNum(w)
    setTargets(mn && mn >= 1000 && wn && wn >= 30 ? toText(suggestTargets(mn, wn, g)) : EMPTY)
  }

  const t = {
    kcal: parseNum(targets.kcal),
    protein: parseNum(targets.protein),
    carbs: parseNum(targets.carbs),
    fat: parseNum(targets.fat),
  }
  const valid = !!parseNum(maintenance) && !!parseNum(weight) && !!t.kcal && t.protein !== null && t.carbs !== null && t.fat !== null

  async function save() {
    const next = t as Macros
    const changed = !settings || JSON.stringify(settings.targets) !== JSON.stringify(next)
    await saveSettings({
      maintenance: parseNum(maintenance)!,
      weightKg: parseNum(weight)!,
      goal,
      targets: next,
      targetsChangedAt: changed ? todayISO() : settings.targetsChangedAt,
      favorites: settings?.favorites ?? [],
    })
    onSaved?.()
  }

  return (
    <>
      <div className="card">
        <div className="grid2">
          <NumberField
            label="Calorías de mantenimiento"
            suffix="kcal"
            value={maintenance}
            onChange={(v) => {
              setMaintenance(v)
              recalc(v, weight, goal)
            }}
          />
          <NumberField
            label="Peso"
            suffix="kg"
            value={weight}
            onChange={(v) => {
              setWeight(v)
              recalc(maintenance, v, goal)
            }}
          />
        </div>
        <div className="segmented">
          {(['bajar', 'mantener'] as const).map((g) => (
            <button
              key={g}
              className={g === goal ? 'on' : ''}
              onClick={() => {
                setGoal(g)
                recalc(maintenance, weight, g)
              }}
            >
              {g === 'bajar' ? 'Bajar grasa' : 'Mantener'}
            </button>
          ))}
        </div>
      </div>
      <div className="card">
        <h3>Metas diarias</h3>
        <p className="muted small">Son una estimación inicial y puedes cambiarlas.</p>
        <div className="grid2">
          {(
            [
              ['kcal', 'Calorías', 'kcal'],
              ['protein', 'Proteína', 'g'],
              ['carbs', 'Carbohidratos', 'g'],
              ['fat', 'Grasa', 'g'],
            ] as const
          ).map(([key, label, suffix]) => (
            <NumberField key={key} label={label} suffix={suffix} value={targets[key]} onChange={(v) => setTargets((o) => ({ ...o, [key]: v }))} />
          ))}
        </div>
        <button className="primary" disabled={!valid} onClick={save}>
          {submitLabel}
        </button>
      </div>
    </>
  )
}
