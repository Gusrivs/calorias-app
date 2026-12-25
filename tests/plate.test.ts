import { describe, expect, it } from 'vitest'
import { parsePlate } from '../src/lib/plate'

const item = (alimento: string, g: number, kcal: number, c: number, p: number, f: number) => ({
  alimento, peso_promedio_g: g, calorias_kcal: kcal, carbohidratos_g: c, proteina_g: p, grasas_g: f,
})
const plate = {
  items: [item('Arroz sofrito', 140, 185, 39, 3.5, 1.5), item('Pollo guisado', 75, 140, 0, 19, 7)],
  totales: { peso_promedio_g: 215, calorias_kcal: 325, carbohidratos_g: 39, proteina_g: 22.5, grasas_g: 8.5 },
}

describe('plato en JSON', () => {
  it('lee los alimentos y suma el total', () => {
    const r = parsePlate(JSON.stringify(plate))
    expect(r.items[0]).toEqual({
      name: 'Arroz sofrito', grams: 140, portionLabel: '140 g', estimate: true,
      macros: { kcal: 185, protein: 3.5, carbs: 39, fat: 1.5 },
    })
    expect(r.total).toEqual({ kcal: 325, protein: 22.5, carbs: 39, fat: 8.5 })
    expect(r.grams).toBe(215)
    expect(r.warnings).toEqual([])
  })
  it('tolera texto alrededor, comillas curvas y números como texto', () => {
    const json = JSON.stringify([{ ...plate.items[0], peso_promedio_g: '140', proteina_g: '3,5' }])
    const messy = 'Aquí está:\n```json\n' + json.replace(/"([^"]*)"/g, '“$1”') + '\n```\nBuen provecho'
    expect(parsePlate(messy).items[0].macros.protein).toBe(3.5)
  })
  it('avisa si el total o los macros no cuadran', () => {
    expect(parsePlate(JSON.stringify({ ...plate, totales: { calorias_kcal: 500 } })).warnings).toHaveLength(1)
    expect(parsePlate(JSON.stringify({ items: [item('Raro', 100, 500, 1, 1, 1)] })).warnings[0]).toContain('Raro')
  })
  it('explica qué falta en vez de inventarlo', () => {
    const { grasas_g, ...sinGrasa } = plate.items[0]
    expect(() => parsePlate(JSON.stringify({ items: [sinGrasa] }))).toThrow('grasas')
    expect(() => parsePlate('{"totales":{}}')).toThrow('items')
    expect(() => parsePlate('hola')).toThrow('JSON')
    expect(() => parsePlate('{"items": [')).toThrow('JSON')
  })
})
