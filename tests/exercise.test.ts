import { describe, expect, it } from 'vitest'
import { burned, currentWeight, parseHevy } from '../src/lib/exercise'

// Invented routine with the shape of Hevy's share text.
const SHARE = `Push
lunes, 5 de ene de 2026 a las 7:05 p.\u00a0m.

Press de Banca (Barra)
Serie 1: 40 kg x 10
Serie 2: 42.5 kg x 8

Fondos
Serie 1: 12 reps

@hevyapp
https://hevy.com/workout/ejemplo`

describe('calorías quemadas', () => {
  it('cuenta solo lo que pasa del reposo', () => {
    // (5 - 1) × 3.5 × 80 / 200 × 30
    expect(burned('eliptica', 'moderada', 30, 80)).toBeCloseTo(168)
  })
  it('aplica el porcentaje completado del HIIT', () => {
    expect(burned('hiit', 'moderada', 20, 80, 75)).toBeCloseTo(burned('hiit', 'moderada', 20, 80) * 0.75)
  })
  it('usa el último pesaje, o el de ajustes', () => {
    expect(currentWeight([{ date: '2026-01-09', kg: 79 }, { date: '2026-01-02', kg: 81 }], 90)).toBe(79)
    expect(currentWeight([], 90)).toBe(90)
  })
})

describe('texto de Hevy', () => {
  it('lee título, fecha, hora, ejercicios y series', () => {
    expect(parseHevy(SHARE)).toEqual({
      name: 'Push',
      date: '2026-01-05',
      time: '19:05',
      setCount: 3,
      exercises: [
        { name: 'Press de Banca (Barra)', sets: ['40 kg x 10', '42.5 kg x 8'] },
        { name: 'Fondos', sets: ['12 reps'] },
      ],
    })
  })
  it('lee inglés y libras', () => {
    const r = parseHevy('Legs\nThursday, Jan 8, 2026 at 12:10am\n\nSquat (Barbell)\nSet 1: 135 lbs x 5')
    expect(r).toMatchObject({ name: 'Legs', date: '2026-01-08', time: '00:10', setCount: 1 })
  })
  it('ignora notas y aguanta que falten líneas en blanco', () => {
    const r = parseHevy('Curl\nuna nota\nSerie 1: 10 kg x 8\nRemo\nSerie 1: 50 kg x 6')
    expect(r?.exercises.map((e) => e.name)).toEqual(['Curl', 'Remo'])
    expect(r?.name).toBe('Gym')
  })
  it('rechaza texto sin series', () => {
    expect(parseHevy('hola')).toBeNull()
    expect(parseHevy('')).toBeNull()
  })
})
