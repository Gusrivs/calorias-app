import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback, useMemo, useState } from 'react'
import { searchFoods, useCatalog } from '../lib/catalog'
import { db, saveSettings } from '../lib/db'
import { fetchProduct, type Lookup } from '../lib/openfoodfacts'
import type { Food, Item, Settings } from '../types'
import FoodSheet from './FoodSheet'
import ManualForm from './ManualForm'
import PlateImport from './PlateImport'
import Scanner from './Scanner'
import { fmt } from './ui'

type Mode = 'buscar' | 'escanear' | 'manual'

type Props = { settings: Settings; confirmLabel: string; canSaveDish?: boolean; onPick: (items: Item[]) => void }

export default function FoodPicker({ settings, confirmLabel, canSaveDish, onPick }: Props) {
  const catalog = useCatalog()
  const [mode, setMode] = useState<Mode>('buscar')
  const [query, setQuery] = useState('')
  const [pasting, setPasting] = useState(false)
  const [selected, setSelected] = useState<Food | null>(null)
  const recent = useLiveQuery(() => db.log.orderBy('createdAt').reverse().limit(60).toArray(), [])

  const favorites = useMemo(
    () => catalog.filter((f) => settings.favorites.includes(f.id)),
    [catalog, settings.favorites],
  )
  const recentFoods = useMemo(() => {
    const ids = [...new Set((recent ?? []).map((e) => e.foodId))].slice(0, 12)
    return ids.map((id) => catalog.find((f) => f.id === id)).filter((f) => f !== undefined)
  }, [recent, catalog])

  const list = (title: string, foods: Food[]) =>
    foods.length > 0 && (
      <section>
        <h3>{title}</h3>
        <ul className="list">
          {foods.map((f) => (
            <li key={f.id}>
              <button onClick={() => setSelected(f)}>
                <span>
                  {f.name}
                  {f.brand && <em className="muted"> · {f.brand}</em>}
                </span>
                <span className="muted small">
                  {f.portions[0]
                    ? `${f.portions[0].label} · ${fmt((f.per100.kcal * f.portions[0].grams) / 100)} kcal`
                    : `100 g · ${fmt(f.per100.kcal)} kcal`}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    )

  const toggleFavorite = (id: string) =>
    saveSettings({
      ...settings,
      favorites: settings.favorites.includes(id)
        ? settings.favorites.filter((x) => x !== id)
        : [...settings.favorites, id],
    })

  const results = searchFoods(catalog, query)

  return (
    <>
      <div className="segmented">
        {(['buscar', 'escanear', 'manual'] as const).map((m) => (
          <button key={m} className={m === mode ? 'on' : ''} onClick={() => setMode(m)}>
            {m === 'buscar' ? 'Buscar' : m === 'escanear' ? 'Escanear' : 'Manual'}
          </button>
        ))}
      </div>

      {mode === 'buscar' && (
        <>
          <input
            className="search"
            type="search"
            placeholder="Frijoles, tortilla, pollo…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query ? (
            results.length ? (
              list('Resultados', results)
            ) : (
              <p className="muted">No está en la lista. Puedes agregarlo en “Manual” o escanear su código.</p>
            )
          ) : (
            <>
              {list('Favoritos', favorites)}
              {list('Recientes', recentFoods)}
              {!favorites.length && !recentFoods.length && <p className="muted">Escribe para buscar un alimento.</p>}
            </>
          )}
        </>
      )}

      {mode === 'escanear' && <Barcode onFood={setSelected} />}
      {mode === 'manual' && (
        <>
          <div className="chips">
            <button className={pasting ? 'chip' : 'chip on'} onClick={() => setPasting(false)}>
              Escribir datos
            </button>
            <button className={pasting ? 'chip on' : 'chip'} onClick={() => setPasting(true)}>
              Pegar JSON
            </button>
          </div>
          {pasting ? <PlateImport canSaveDish={canSaveDish} onPick={onPick} /> : <ManualForm onSaved={setSelected} />}
        </>
      )}

      {selected && (
        <FoodSheet
          food={selected}
          confirmLabel={confirmLabel}
          favorite={settings.favorites.includes(selected.id)}
          onToggleFavorite={() => toggleFavorite(selected.id)}
          onClose={() => setSelected(null)}
          onConfirm={(item) => {
            setSelected(null)
            onPick([item])
          }}
        />
      )}
    </>
  )
}

function Barcode({ onFood }: { onFood: (f: Food) => void }) {
  const [code, setCode] = useState('')
  const [result, setResult] = useState<Lookup | null>(null)
  const [status, setStatus] = useState('')
  const [scanning, setScanning] = useState(true)

  const lookup = useCallback(
    async (barcode: string) => {
      setScanning(false)
      setCode(barcode)
      setResult(null)
      // Products seen before work offline.
      const saved = await db.foods.where('barcode').equals(barcode).first()
      if (saved) return onFood(saved)
      setStatus('Buscando…')
      try {
        const r = await fetchProduct(barcode)
        setStatus('')
        if (r.status === 'found') {
          await db.foods.put(r.food)
          onFood(r.food)
        } else setResult(r)
      } catch {
        setStatus('No pude consultar Open Food Facts. Revisa tu conexión e intenta de nuevo.')
      }
    },
    [onFood],
  )

  return (
    <>
      {scanning ? (
        <Scanner onCode={lookup} />
      ) : (
        <button className="secondary" onClick={() => setScanning(true)}>
          Escanear otro
        </button>
      )}
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault()
          if (/^\d{6,14}$/.test(code)) lookup(code)
        }}
      >
        <input className="search" inputMode="numeric" placeholder="Código de barras" value={code} onChange={(e) => setCode(e.target.value.trim())} />
        <button className="secondary">Buscar</button>
      </form>
      {status && <p className="notice">{status}</p>}
      {result && result.status !== 'found' && (
        <>
          <p className="notice">
            {result.status === 'not-found'
              ? 'Ese producto no está en Open Food Facts.'
              : 'El producto está incompleto.'}{' '}
            Copia los datos de la etiqueta y quedará guardado.
          </p>
          <ManualForm
            key={result.barcode}
            name={result.status === 'incomplete' ? result.name : ''}
            barcode={result.barcode}
            onSaved={onFood}
          />
        </>
      )}
      <p className="muted small">Datos de productos: Open Food Facts (ODbL).</p>
    </>
  )
}
