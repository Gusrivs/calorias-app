import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import FoodPicker from '../components/FoodPicker'
import { fmt, MacroLine, NumberField, parseNum } from '../components/ui'
import { db, newId } from '../lib/db'
import { scale, sum } from '../lib/nutrition'
import type { Recipe, Settings } from '../types'

export default function Recipes({ settings }: { settings: Settings }) {
  const recipes = useLiveQuery(() => db.recipes.toArray(), []) ?? []
  const [draft, setDraft] = useState<Recipe | null>(null)

  if (draft) return <Editor recipe={draft} settings={settings} onDone={() => setDraft(null)} />

  return (
    <>
      <h1>Mis platos y recetas</h1>
      <p className="muted">Combos que repites (“mi desayuno”) o recetas de casa divididas en porciones.</p>
      {recipes.map((r) => (
        <button className="card tap" key={r.id} onClick={() => setDraft(r)}>
          <strong>{r.name}</strong>
          <MacroLine m={scale(sum(r.items.map((i) => i.macros)), 100 / r.servings)} />
          <span className="muted small">
            por porción · rinde {fmt(r.servings)}
          </span>
        </button>
      ))}
      <button className="primary" onClick={() => setDraft({ id: newId(), name: '', servings: 1, items: [], createdAt: Date.now() })}>
        + Nueva receta
      </button>
    </>
  )
}

function Editor({ recipe, settings, onDone }: { recipe: Recipe; settings: Settings; onDone: () => void }) {
  const [name, setName] = useState(recipe.name)
  const [servings, setServings] = useState(String(recipe.servings))
  const [items, setItems] = useState(recipe.items)
  const [adding, setAdding] = useState(false)
  const n = parseNum(servings)

  if (adding)
    return (
      <>
        <button className="ghost" onClick={() => setAdding(false)}>
          ‹ Volver a la receta
        </button>
        <h2>Agregar ingrediente</h2>
        <p className="muted small">Pon la cantidad usada en la receta completa.</p>
        <FoodPicker
          settings={settings}
          confirmLabel="Agregar ingrediente"
          onPick={(added) => {
            setItems((l) => [...l, ...added])
            setAdding(false)
          }}
        />
      </>
    )

  return (
    <>
      <button className="ghost" onClick={onDone}>
        ‹ Cancelar
      </button>
      <div className="card">
        <label className="field">
          <span>Nombre</span>
          <span className="input">
            <input value={name} placeholder="Ej. Tres leches de mamá" onChange={(e) => setName(e.target.value)} />
          </span>
        </label>
        <NumberField label="¿Cuántas porciones salen?" value={servings} onChange={setServings} />
        <ul className="list">
          {items.map((i, index) => (
            <li key={index} className="row">
              <span>
                {i.name} <em className="muted">· {i.portionLabel}</em>
              </span>
              <button className="ghost danger" aria-label={`Quitar ${i.name}`} onClick={() => setItems((l) => l.filter((_, x) => x !== index))}>
                ✕
              </button>
            </li>
          ))}
        </ul>
        <button className="secondary" onClick={() => setAdding(true)}>
          + Ingrediente
        </button>
      </div>
      {!!n && items.length > 0 && (
        <p className="preview">
          Por porción: <MacroLine m={scale(sum(items.map((i) => i.macros)), 100 / n)} />
        </p>
      )}
      <button
        className="primary"
        disabled={!name.trim() || !n || !items.length}
        onClick={async () => {
          await db.recipes.put({ ...recipe, name: name.trim(), servings: n!, items })
          onDone()
        }}
      >
        Guardar
      </button>
      <button
        className="ghost danger"
        onClick={async () => {
          if (confirm('¿Borrar esta receta?')) {
            await db.recipes.delete(recipe.id)
            onDone()
          }
        }}
      >
        Borrar receta
      </button>
    </>
  )
}
