// End-to-end check on a phone-sized screen. Run `npm run build` first, then `npm run e2e`.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium, devices } = createRequire(import.meta.url)('playwright')
const server = await preview({ preview: { port: 4173 } })
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch()
const context = await browser.newContext({ ...devices['iPhone 13'], locale: 'es-SV', acceptDownloads: true })
// Desktop download path instead of the phone share sheet.
await context.addInitScript(() => (navigator.canShare = undefined))
const page = await context.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('dialog', (d) => d.accept())
const shots = process.env.SHOTS
const shot = (name) => shots && page.screenshot({ path: `${shots}/${name}.png` })
const button = (name) => page.getByRole('button', { name, exact: true })

await page.goto(url)
await page.getByLabel('Calorías de mantenimiento').fill('2000')
await page.getByLabel('Peso').fill('90')
assert.equal(await page.getByLabel('Calorías', { exact: false }).nth(1).inputValue(), '1650')
await button('Empezar').click()
await page.getByText('kcal restantes').waitFor()

// Manual food, logged to breakfast.
await page.locator('a[href="#/agregar/desayuno"]').click()
await button('Manual').click()
await page.getByLabel('Nombre').fill('Alimento de prueba')
await page.getByLabel('Calorías').fill('300')
await page.getByLabel('Proteína').fill('20')
await page.getByLabel('Carbohidratos').fill('30')
await page.getByLabel('Grasa').fill('11')
await button('Guardar alimento').click()
await button('Agregar').click()
await page.getByText('Alimento de prueba agregado').waitFor()
await shot('agregar')
await page.getByRole('link', { name: '‹ Listo' }).click()
await page.getByText('1,350').waitFor()

// Search finds it, a second portion goes to dinner.
await page.locator('a[href="#/agregar/cena"]').click()
await button('Buscar').click()
await page.getByPlaceholder('Frijoles, tortilla, pollo…').fill('prueba')
await page.getByRole('button', { name: /Alimento de prueba/ }).click()
await button('Más').click()
await button('Agregar').click()
await page.getByRole('link', { name: '‹ Listo' }).click()
await page.getByText('900').waitFor()
await shot('hoy')

// Recipe built from that food.
await page.getByRole('link', { name: 'Platos' }).click()
await button('+ Nueva receta').click()
await page.getByLabel('Nombre').fill('Postre de prueba')
await page.getByLabel('¿Cuántas porciones salen?').fill('4')
await button('+ Ingrediente').click()
await page.getByRole('button', { name: /Alimento de prueba/ }).first().click()
await button('Agregar ingrediente').click()
await button('Guardar').click()
await page.getByText('75 kcal').waitFor()

// Weight entry draws the chart.
await page.getByRole('link', { name: 'Progreso' }).click()
await page.getByLabel('Peso').fill('90')
await button('Guardar peso').click()
await page.getByRole('img', { name: 'Evolución del peso en kilogramos' }).waitFor()
await shot('progreso')

// Exercise: the three kinds are logged and the food budget does not move.
await page.getByRole('link', { name: 'Hoy' }).click()
const logExercise = async (fill) => {
  await page.getByRole('link', { name: '+ Registrar' }).click()
  await fill()
  await button('Guardar ejercicio').click()
  await page.getByText('kcal restantes').waitFor()
}
await logExercise(async () => {
  await page.getByLabel('Duración del video').fill('20')
  await page.getByLabel('Completado').fill('80')
})
await logExercise(async () => {
  await button('Elíptica').click()
  await page.getByLabel('Duración').fill('30')
  await page.getByText('≈ 189 kcal quemadas').waitFor()
})
const hevy = 'Push\nlunes, 5 de ene de 2026 a las 7:05 p. m.\n\nPress de Banca (Barra)\nSerie 1: 40 kg x 10\nSerie 2: 42.5 kg x 8\n\n@hevyapp'
await page.getByRole('link', { name: '+ Registrar' }).click()
await button('Gym').click()
await page.getByLabel('Pega aquí el texto de Hevy').fill(hevy)
await page.getByText('1 ejercicio · 2 series').waitFor()
await shot('hevy')
await button('Guardar ejercicio').click()
// Saved on the date written in the text.
await page.getByRole('button', { name: /^Push/ }).waitFor()
await page.getByRole('link', { name: '+ Registrar' }).click()
await button('Gym').click()
await page.getByLabel('Pega aquí el texto de Hevy').fill(hevy)
await page.getByText('Ya registraste esta sesión').waitFor()
await page.getByRole('link', { name: '‹ Volver' }).click()
for (let i = 0; i < 400 && !(await button('Día siguiente').isDisabled()); i++) await button('Día siguiente').click()
await page.getByRole('button', { name: /^Elíptica/ }).waitFor()
await page.getByText('900', { exact: true }).waitFor()
await page.getByRole('heading', { name: 'Ejercicio' }).scrollIntoViewIfNeeded()
await shot('ejercicio')

// Works offline after the service worker takes over.
await page.getByRole('link', { name: 'Hoy' }).click()
await page.evaluate(() => navigator.serviceWorker.ready)
await context.setOffline(true)
await page.reload()
await page.getByText('900').waitFor()
await context.setOffline(false)

// Export, delete a meal, import: the meal comes back.
await page.getByRole('link', { name: 'Ajustes' }).click()
const download = page.waitForEvent('download')
await button('Exportar datos').click()
const backup = await (await download).path()
assert.equal(JSON.parse(readFileSync(backup, 'utf8')).log.length, 2)
assert.equal(JSON.parse(readFileSync(backup, 'utf8')).workouts.length, 3)
await shot('ajustes')
await page.getByRole('link', { name: 'Hoy' }).click()
await page.locator('.list button').first().click()
await button('Borrar').click()
await page.getByText('1,200').waitFor()
await page.getByRole('link', { name: 'Ajustes' }).click()
await page.locator('input[type=file]').setInputFiles(backup)
await page.getByText('Respaldo restaurado.').waitFor()
await page.getByRole('link', { name: 'Hoy' }).click()
await page.getByText('900').waitFor()

// Built-in foods and the suggested menu.
await page.locator('a[href="#/agregar/almuerzo"]').click()
await page.getByPlaceholder('Frijoles, tortilla, pollo…').fill('pupusa')
await page.getByRole('button', { name: /Pupusa revuelta/ }).click()
await shot('porcion')
await button('Agregar').click()
await page.getByRole('link', { name: '‹ Listo' }).click()
await page.getByRole('button', { name: /^Pupusa revuelta/ }).waitFor()

// Barcode typed by hand (no camera here); the product service is faked so the test runs offline.
await context.route('https://world.openfoodfacts.org/**', (route) =>
  route.fulfill({
    headers: { 'access-control-allow-origin': '*' },
    json: { status: 1, product: { product_name: 'Producto escaneado', nutriments: { 'energy-kcal_100g': 400, proteins_100g: 10, carbohydrates_100g: 60, fat_100g: 13 } } },
  }),
)
await page.locator('a[href="#/agregar/refaccion"]').click()
await button('Escanear').click()
await page.getByPlaceholder('Código de barras').fill('12345678')
await page.getByRole('button', { name: 'Buscar' }).last().click()
await page.getByRole('dialog', { name: 'Producto escaneado' }).waitFor()
await page.getByRole('button', { name: 'Cerrar' }).click()
await page.getByRole('link', { name: '‹ Listo' }).click()

// A plate pasted as JSON, the way a chat app returns it.
const item = (alimento, g, kcal, c, p, f) => ({ alimento, peso_promedio_g: g, calorias_kcal: kcal, carbohidratos_g: c, proteina_g: p, grasas_g: f })
const plate = { items: [item('Arroz de foto', 140, 185, 39, 3.5, 1.5), item('Pollo de foto', 75, 140, 0, 19, 7)], totales: { calorias_kcal: 325 } }
await page.getByRole('link', { name: 'Hoy' }).click()
await page.locator('a[href="#/agregar/almuerzo"]').click()
await button('Manual').click()
await button('Pegar JSON').click()
await page.getByLabel('Pega aquí el JSON de tu plato').fill('Claro:\n```json\n' + JSON.stringify(plate, null, 2) + '\n```')
await page.getByText('Total: 325 kcal').waitFor()
await shot('json')
await page.getByLabel('Guardar también en Platos (opcional)').fill('Plato de foto')
await button('Agregar plato').click()
await page.getByText('2 alimentos agregados').waitFor()
await page.getByRole('link', { name: '‹ Listo' }).click()
await page.getByRole('button', { name: /^Arroz de foto/ }).waitFor()
await page.getByRole('button', { name: /^Pollo de foto/ }).waitFor()
await page.getByRole('link', { name: 'Platos' }).click()
await page.getByText('Plato de foto').waitFor()

await page.getByRole('link', { name: 'Menú' }).click()
await button('Lunes').click()
await shot('menu')
await page.getByRole('button', { name: /^Registrar en/ }).first().click()
await button('✓ Registrado').waitFor()
await page.getByRole('link', { name: 'Hoy' }).click()
await page.getByRole('button', { name: /^Huevos picados/ }).waitFor()

assert.deepEqual(errors, [])
await browser.close()
await server.close()
console.log('e2e: todo pasó')
