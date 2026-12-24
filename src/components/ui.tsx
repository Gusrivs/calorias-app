import type { ReactNode } from 'react'
import type { Macros } from '../types'

export const fmt = (n: number) => Math.round(n).toLocaleString('en-US')

export const MacroLine = ({ m }: { m: Macros }) => (
  <span className="muted small">
    {fmt(m.kcal)} kcal · P {fmt(m.protein)} · C {fmt(m.carbs)} · G {fmt(m.fat)}
  </span>
)

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <header className="row">
          <h2>{title}</h2>
          <button className="ghost" onClick={onClose} aria-label="Cerrar">
            ✕
          </button>
        </header>
        {children}
      </div>
    </div>
  )
}

/** Text input for decimals: accepts "1,5" as well as "1.5". */
export function NumberField(props: { label: string; value: string; onChange: (v: string) => void; suffix?: string }) {
  return (
    <label className="field">
      <span>{props.label}</span>
      <span className="input">
        <input
          inputMode="decimal"
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
          onFocus={(e) => e.target.select()}
        />
        {props.suffix && <em>{props.suffix}</em>}
      </span>
    </label>
  )
}

export const parseNum = (s: string) => {
  const n = Number(s.trim().replace(',', '.'))
  return s.trim() !== '' && Number.isFinite(n) && n >= 0 ? n : null
}
