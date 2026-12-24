// Renders the PNG app icons from public/icons/icon.svg (run after changing it).
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')
const svg = readFileSync('public/icons/icon.svg', 'utf8')
const browser = await chromium.launch()
const page = await browser.newPage()

async function render(file, size, inset = 0) {
  await page.setViewportSize({ width: size, height: size })
  const inner = size * (1 - inset * 2)
  await page.setContent(
    `<body style="margin:0;background:#101312;display:grid;place-items:center;height:${size}px">
     <div style="width:${inner}px;height:${inner}px">${svg.replace('<svg ', `<svg width="${inner}" height="${inner}" `)}</div></body>`,
  )
  await page.screenshot({ path: `public/icons/${file}` })
}

await render('icon-192.png', 192)
await render('icon-512.png', 512)
await render('maskable-512.png', 512, 0.1)
await render('apple-touch-icon.png', 180)
await browser.close()
