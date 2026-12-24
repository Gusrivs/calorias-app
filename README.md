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

## Datos de alimentos

- Tabla de Composición de Alimentos de Centroamérica, INCAP/OPS, 2.ª edición (© INCAP). Se incluye solo una selección, con su código.
- USDA FoodData Central (dominio público) para lo que la tabla no trae.
- Productos empacados: Open Food Facts (ODbL), consultado al escanear.
- Los platos preparados y los gramos de cada medida casera son estimaciones.

`src/data/foods.json` se genera con `python3 scripts/build_foods.py tca.txt`, donde `tca.txt` es la tabla convertida con `pdftotext -layout`.
