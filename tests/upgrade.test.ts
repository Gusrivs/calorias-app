import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { describe, expect, it } from 'vitest'

describe('actualización de la base', () => {
  it('conserva lo registrado con la versión anterior', async () => {
    const old = new Dexie('mi-dieta')
    old.version(1).stores({ log: 'id, date, createdAt', foods: 'id, barcode', recipes: 'id', weights: 'date', meta: 'key' })
    await old.table('log').add({ id: 'a', date: '2026-01-01', createdAt: 1 })
    await old.table('weights').add({ date: '2026-01-01', kg: 80 })
    old.close()

    const { db } = await import('../src/lib/db')
    expect(await db.log.count()).toBe(1)
    expect(await db.weights.count()).toBe(1)
    expect(await db.workouts.count()).toBe(0)
  })
})
