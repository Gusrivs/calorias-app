import TargetsForm from '../components/TargetsForm'

export default function Onboarding() {
  return (
    <main>
      <h1>Mi Dieta</h1>
      <p className="muted">Escribe tus datos para calcular tus metas. Se guardan solo en este teléfono.</p>
      <TargetsForm submitLabel="Empezar" />
    </main>
  )
}
