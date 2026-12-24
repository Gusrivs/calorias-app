import { useState } from 'react'
import TargetsForm from '../components/TargetsForm'
import { todayISO } from '../lib/dates'
import { exportData, importData, parseBackup } from '../lib/db'
import type { Settings } from '../types'

export default function SettingsScreen({ settings }: { settings: Settings }) {
  const [message, setMessage] = useState('')
  const [version, setVersion] = useState(0) // remounts the form after an import

  async function download() {
    const file = new File([JSON.stringify(await exportData())], `mi-dieta-${todayISO()}.json`, { type: 'application/json' })
    // On phones the share sheet lets you save to Files or Drive.
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] }).catch(() => {})
      return
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(file)
    a.download = file.name
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  async function restore(file: File) {
    try {
      const backup = parseBackup(await file.text())
      if (!confirm('Esto reemplaza todo lo que tienes en el teléfono por el respaldo. ¿Continuar?')) return
      await importData(backup)
      setVersion((v) => v + 1)
      setMessage('Respaldo restaurado.')
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'No pude leer el archivo.')
    }
  }

  return (
    <>
      <h1>Ajustes</h1>
      <TargetsForm key={`${version}-${JSON.stringify(settings.targets)}`} settings={settings} submitLabel="Guardar cambios" onSaved={() => setMessage('Metas guardadas.')} />
      {message && (
        <p className="toast" role="status">
          {message}
        </p>
      )}
      <div className="card">
        <h3>Respaldo</h3>
        <p className="muted small">Todo se guarda solo en este teléfono. Exporta una copia de vez en cuando.</p>
        <button className="secondary" onClick={download}>
          Exportar datos
        </button>
        <label className="button secondary">
          Importar respaldo
          <input
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (file) restore(file)
            }}
          />
        </label>
      </div>
      <div className="card small muted">
        <h3>Sobre los datos</h3>
        <p>Cada alimento muestra su fuente. Los platos marcados como “estimados” se calculan a partir de sus ingredientes.</p>
        <p>Alimentos: Tabla de Composición de Alimentos de Centroamérica, INCAP/OPS (2.ª ed.), y USDA FoodData Central. Los gramos de cada medida casera son aproximados.</p>
        <p>Productos empacados: Open Food Facts, licencia ODbL.</p>
        <p>Calorías quemadas: estimación con los MET del Compendium of Physical Activities 2024 (HIIT se aproxima con circuito).</p>
        <p>Esta app no sustituye la orientación de un nutricionista o médico.</p>
      </div>
    </>
  )
}
