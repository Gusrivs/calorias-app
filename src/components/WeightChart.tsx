import { useState } from 'react'
import { addDays, dayLabel } from '../lib/dates'
import type { Weight } from '../types'

const W = 340
const H = 180
const PAD = { left: 34, right: 10, top: 10, bottom: 22 }

const dayNumber = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000

/** Daily weigh-ins as dots, 7-day average as the line. Tap to read a day. */
export default function WeightChart({ weights }: { weights: Weight[] }) {
  const [active, setActive] = useState<number | null>(null)
  const points = weights.map((w) => {
    const window = weights.filter((x) => x.date > addDays(w.date, -7) && x.date <= w.date)
    return { ...w, day: dayNumber(w.date), avg: window.reduce((a, b) => a + b.kg, 0) / window.length }
  })
  const values = points.flatMap((p) => [p.kg, p.avg])
  const min = Math.floor(Math.min(...values) - 0.5)
  const max = Math.ceil(Math.max(...values) + 0.5)
  const first = points[0].day
  const span = points[points.length - 1].day - first || 1
  const single = points.length === 1
  const x = (day: number) =>
    single ? (PAD.left + W - PAD.right) / 2 : PAD.left + ((day - first) / span) * (W - PAD.left - PAD.right)
  const y = (kg: number) => PAD.top + ((max - kg) / (max - min)) * (H - PAD.top - PAD.bottom)
  const p = active === null ? null : points[active]

  function pick(e: React.PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - box.left) / box.width) * W
    const distances = points.map((q) => Math.abs(x(q.day) - px))
    setActive(distances.indexOf(Math.min(...distances)))
  }

  return (
    <figure className="chart">
      <figcaption className="legend small">
        <span>
          <i className="dot" /> Peso del día
        </span>
        <span>
          <i className="line" /> Promedio 7 días
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Evolución del peso en kilogramos" onPointerDown={pick} onPointerMove={pick}>
        {[min, (min + max) / 2, max].map((v) => (
          <g key={v}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} className="grid" />
            <text x={PAD.left - 6} y={y(v) + 3} textAnchor="end">
              {Number.isInteger(v) ? v : v.toFixed(1)}
            </text>
          </g>
        ))}
        <text x={single ? x(first) : PAD.left} y={H - 6} textAnchor={single ? 'middle' : 'start'}>
          {dayLabel(points[0].date)}
        </text>
        {!single && (
          <text x={W - PAD.right} y={H - 6} textAnchor="end">
            {dayLabel(points[points.length - 1].date)}
          </text>
        )}
        {p && <line x1={x(p.day)} x2={x(p.day)} y1={PAD.top} y2={H - PAD.bottom} className="crosshair" />}
        <polyline className="average" points={points.map((q) => `${x(q.day)},${y(q.avg)}`).join(' ')} />
        {points.map((q) => (
          <circle key={q.date} cx={x(q.day)} cy={y(q.kg)} r={4} className="weigh" />
        ))}
      </svg>
      <p className="small muted" role="status">
        {p ? `${dayLabel(p.date)}: ${p.kg.toFixed(1)} kg · promedio ${p.avg.toFixed(1)} kg` : 'Toca la gráfica para ver un día.'}
      </p>
    </figure>
  )
}
