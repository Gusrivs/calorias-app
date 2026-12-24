# Mi Dieta

App web instalable (PWA) para registrar comidas, calorías y macros, con comida salvadoreña. Sin cuentas ni suscripciones: los datos quedan en el teléfono.

## Instalar en el celular

- **iPhone:** abre la página en Safari → Compartir → **Agregar a inicio**.
- **Android:** abre la página en Chrome → menú → **Instalar app**.

## Publicación

Cada push a `main` corre las pruebas y publica en GitHub Pages. Solo una vez: **Settings → Pages → Source: GitHub Actions**.

## Desarrollo

```bash
npm install
npm run dev
npm test
npm run build && npm run e2e
```
