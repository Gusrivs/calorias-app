import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { todayISO } from './lib/dates'
import { db } from './lib/db'
import Add from './screens/Add'
import Exercise from './screens/Exercise'
import MenuScreen from './screens/Menu'
import Onboarding from './screens/Onboarding'
import Progress from './screens/Progress'
import Recipes from './screens/Recipes'
import SettingsScreen from './screens/Settings'
import Today from './screens/Today'
import type { MealId } from './types'

const TABS = [
  { path: 'hoy', label: 'Hoy', icon: '◉' },
  { path: 'menu', label: 'Menú', icon: '☰' },
  { path: 'platos', label: 'Platos', icon: '◒' },
  { path: 'progreso', label: 'Progreso', icon: '↗' },
  { path: 'ajustes', label: 'Ajustes', icon: '⚙' },
]

// Hash routing: works on GitHub Pages and makes the Android back button behave.
function useRoute() {
  const read = () => location.hash.replace(/^#\/?/, '').split('/')
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const onChange = () => {
      setRoute(read())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

export const go = (path: string) => {
  location.hash = `/${path}`
}

export default function App() {
  const [screen = '', arg] = useRoute()
  const [date, setDate] = useState(todayISO)
  // null = still loading, undefined-safe: false means "no settings yet".
  const settings = useLiveQuery(async () => (await db.meta.get('settings'))?.value ?? false, [], null)

  if (settings === null) return null
  if (settings === false) return <Onboarding />

  const tab = TABS.some((t) => t.path === screen) ? screen : 'hoy'
  if (screen === 'agregar') return <Add date={date} meal={(arg as MealId) || 'desayuno'} settings={settings} />

  if (screen === 'ejercicio') {
    return (
      <Exercise
        date={date}
        settings={settings}
        onSaved={(d) => {
          setDate(d)
          go('hoy')
        }}
      />
    )
  }

  return (
    <>
      <main>
        {tab === 'hoy' && <Today date={date} setDate={setDate} settings={settings} />}
        {tab === 'menu' && <MenuScreen date={date} settings={settings} />}
        {tab === 'platos' && <Recipes settings={settings} />}
        {tab === 'progreso' && <Progress settings={settings} />}
        {tab === 'ajustes' && <SettingsScreen settings={settings} />}
      </main>
      <nav className="tabs">
        {TABS.map((t) => (
          <a key={t.path} href={`#/${t.path}`} className={t.path === tab ? 'on' : ''}>
            <span aria-hidden>{t.icon}</span>
            {t.label}
          </a>
        ))}
      </nav>
    </>
  )
}
