const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { createHash } = require('node:crypto')
const { mkdir } = require('node:fs/promises')
const base = process.argv[2] ?? 'http://127.0.0.1:4175/'
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')

async function check(browser, mobile) {
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 }
  const context = await browser.newContext({
    viewport,
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  try {
    const button = (name) => page.getByRole('button', { name, exact: true })
    const press = (target) => (mobile ? target.tap() : target.click())
    const view = page.locator('canvas')
    const pixelHash = async () => hash(await view.screenshot())
    const compareVisual = async (before) => assert.notEqual(await pixelHash(), before)
    const timeInput = (name) => page.getByLabel(name, { exact: true })
    assert.equal((await page.goto(base)).status(), 200)
    await page.getByRole('heading', { level: 1, name: 'Calvo y Bascuñán' }).waitFor()
    await page.locator('.regional-hero-image').evaluate((image) => image.decode())
    if (!mobile) await page.screenshot({ path: 'test-results/regional-portada.png' })
    await press(page.getByRole('link', { name: 'Explorar estadio', exact: true }))
    await page.locator('[data-sector="pacifico"]').waitFor()
    assert.equal(await view.evaluate((el) => !!el.getContext('webgl2')), true)
    await page.locator('.loading').waitFor({ state: 'hidden' })
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
    if (!mobile) await page.screenshot({ path: 'test-results/regional-exterior.png' })
    await press(button('Vista aérea'))
    if (!mobile) await page.screenshot({ path: 'test-results/regional-aerea.png' })
    await press(button('Vista 3D'))
    await press(button('Acercar'))
    await press(button('Restablecer vista'))
    const marker = page.locator('[data-sector="pacifico"]')
    const origin = await marker.evaluate((el) => el.style.left)
    if (mobile) {
      const bounds = await view.boundingBox()
      const x = Math.round(bounds.x + bounds.width * 0.5),
        y = Math.round(bounds.y + bounds.height * 0.45)
      const client = await context.newCDPSession(page)
      await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: x - 68, y: y + 13 }],
      })
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    } else {
      const bounds = await view.boundingBox()
      const x = bounds.x + bounds.width * 0.5,
        y = bounds.y + bounds.height * 0.4
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x - 89, y + 30, { steps: 6 })
      await page.mouse.up()
    }
    await page.waitForFunction(
      (x) => document.querySelector('[data-sector="pacifico"]').style.left !== x,
      origin,
    )
    await press(button('Restablecer vista'))

    await press(button('Luz y sombras'))
    await timeInput('Fecha').fill('2026-12-21')
    await timeInput('Hora').fill('08:30')
    const morning = await pixelHash()
    await timeInput('Hora').fill('14:00')
    await compareVisual(morning)
    const afternoon = await pixelHash()
    await timeInput('Fecha').fill('2026-06-21')
    await compareVisual(afternoon)
    assert.match(await page.locator('.simulation-context').innerText(), /UTC-04:00/)
    if (!mobile) await page.screenshot({ path: 'test-results/regional-luz-solar.png' })
    await press(button('Avanzar 15 minutos'))
    assert.equal(await timeInput('Hora').inputValue(), '14:15')
    await press(button('Retroceder 15 minutos'))
    assert.equal(await timeInput('Hora').inputValue(), '14:00')
    await timeInput('Hora').fill('23:15')
    await press(button('Luz artificial'))
    assert.match(await page.locator('.exposure-card').innerText(), /82%/)
    if (!mobile) await page.screenshot({ path: 'test-results/regional-focos.png' })
    const nightAuto = await pixelHash()
    await page.getByLabel('Modo de luminarias').selectOption('off')
    assert.match(await page.locator('.exposure-card').innerText(), /0%/)
    await compareVisual(nightAuto)
    await page.getByLabel('Modo de luminarias').selectOption('on')
    await timeInput('Intensidad artificial').focus()
    await timeInput('Intensidad artificial').press('Home')
    await timeInput('Intensidad artificial').press('ArrowRight')
    assert.match(await page.locator('.exposure-card').innerText(), /1%/)
    await page.getByLabel('Modo de luminarias').selectOption('auto')
    await press(button('Luz natural'))
    await timeInput('Hora').fill('18:00')
    await press(button('Luz artificial'))
    assert.match(await page.locator('.exposure-card').innerText(), /0%/)
    await press(button('Explorar estadio'))

    await press(page.locator('.sectorCard').filter({ hasText: 'Tribuna Pacífico' }))
    const available = page.locator('.picker').getByRole('button', { name: /^Asiento \d+$/ })
    const seat = await available.first().innerText()
    await press(available.first())
    const details = page.locator('.details')
    const selection = await details.innerText()
    assert.match(selection, new RegExp('Asiento ' + seat + '\\b'))
    await press(button('Luz y sombras'))
    await timeInput('Hora').fill('10:00')
    await page
      .locator('.exposure-result')
      .getByText(/Sol directo|Sombra|Exposición parcial/)
      .waitFor()
    assert.match(await page.locator('.exposure-card').innerText(), new RegExp('Asiento ' + seat + '\\b'))
    assert.equal(await details.innerText(), selection)

    await press(button('Cómo llegar a mi asiento'))
    assert.match(
      await page.locator('.route-destination').innerText(),
      new RegExp('Asiento ' + seat + '\\b'),
    )
    const start = page.getByLabel('Punto de partida')
    await start.selectOption('sur')
    await press(button('Trazar recorrido'))
    const steps = page.locator('.route-steps button')
    await steps.first().waitFor()
    assert.match(await page.locator('.route-steps').innerText(), /Acceso sur/i)
    assert.match(await page.locator('.route-steps').innerText(), /Escaleras/)
    if (!mobile) await page.screenshot({ path: 'test-results/regional-ruta.png' })
    const fullRoute = await pixelHash()
    await press(steps.first())
    await compareVisual(fullRoute)
    await press(button('Siguiente'))
    await press(button('Ver recorrido completo'))
    await page.getByText('Buscar sin escaleras', { exact: true }).click()
    await page.getByRole('heading', { name: 'Ruta sin escaleras no disponible' }).waitFor()
    await page.getByText('Buscar sin escaleras', { exact: true }).click()
    await start.selectOption('norte')
    assert.match(await page.locator('.route-steps').innerText(), /Explanada norte/i)
    if (mobile) await page.screenshot({ path: 'test-results/regional-ruta-movil.png' })
    await press(button('Volver a explorar'))
    assert.equal(await details.innerText(), selection)
    await press(button('Continuar'))
    await press(button('Confirmar selección'))
    await page.getByRole('heading', { name: 'Selección confirmada' }).waitFor()
    const finish = page.getByRole('dialog').getByRole('button', { name: 'Volver al estadio' })
    await press(finish)
    await press(page.locator('.sectorCard').filter({ hasText: 'Tribuna Andes' }))
    await page.locator('.picker').getByText('Tribuna Andes', { exact: true }).waitFor()

    await press(button('Encuentra tu asiento'))
    const finder = page.getByRole('complementary', { name: 'Encuentra tu asiento' })
    const find = finder.getByRole('button', { name: 'Localizar asiento' })
    const code = finder.getByLabel('O ingresa el código de la localidad')
    await code.fill('N-99-999')
    await press(find)
    await finder.getByRole('alert').waitFor()
    await code.fill('n-2-')
    assert.ok(await finder.locator('datalist').last().locator('option').count())
    await code.fill('  Galería Norte fila 02 asiento 015 ')
    await code.press('Enter')
    await finder.getByText(/Fila 2 · Asiento 15 · N-2-15/).waitFor()
    await page.getByText('Ubicación de tu asiento', { exact: true }).waitFor()
    if (!mobile) await page.screenshot({ path: 'test-results/regional-butaca-localizada.png' })
    const located = await pixelHash()
    await press(finder.getByRole('button', { name: 'Ver desde mi asiento' }))
    await compareVisual(located)
    const north = await pixelHash()
    if (!mobile) await page.screenshot({ path: 'test-results/regional-interior-norte.png' })
    const southPlan = finder.getByRole('button', { name: 'Galería Sur en el plano', exact: true })
    await press(southPlan)
    assert.equal(await southPlan.getAttribute('aria-pressed'), 'true')
    await finder.getByLabel('Fila', { exact: true }).fill('2')
    const seats = finder.getByRole('group', { name: 'Localidades del bloque' })
    await press(seats.getByRole('button', { name: /^Ubicar asiento 15(?:, no disponible)?$/ }))
    await finder.locator('.finder-summary').getByText(/S-2-15/).waitFor()
    await press(finder.getByRole('button', { name: 'Ver desde mi asiento' }))
    await compareVisual(north)
    const south = await pixelHash()
    const comparison = finder.getByRole('region', { name: 'Comparar perspectivas' })
    await press(comparison.getByRole('button', { name: 'Ver perspectiva N-2-15', exact: true }))
    await finder.locator('.finder-summary').getByText(/N-2-15/).waitFor()
    await compareVisual(south)
    await press(comparison.getByRole('button', { name: 'Ver perspectiva S-2-15', exact: true }))
    await finder.locator('.finder-summary').getByText(/S-2-15/).waitFor()
    await page.screenshot({
      path: 'test-results/regional-interior-sur' + (mobile ? '-movil' : '') + '.png',
    })
    await press(finder.getByRole('button', { name: 'Cómo llegar a mi asiento' }))
    await page.locator('.navigation-results').waitFor()
    assert.equal(await page.getByLabel('Punto de partida').inputValue(), 'sur')
    assert.match(await page.locator('.route-destination').innerText(), /Fila 2 · Asiento 15/)
    await press(button('Encuentra tu asiento'))
    await finder.locator('.finder-summary').getByText(/S-2-15/).waitFor()
    await press(finder.getByRole('button', { name: 'Vista general del asiento' }))
    await button('Vista aérea').waitFor()
    await finder.locator('.finder-summary').getByText(/S-2-15/).waitFor()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    assert.deepEqual(errors, [])
    console.log(
      (mobile ? '390 × 844, táctil' : '1440 × 900, escritorio') +
        ': plano, comparación, iluminación, sombras, ruta, buscador y perspectiva verificados.',
    )
  } finally {
    await context.close()
  }
}

async function tablet(browser) {
  const page = await browser.newPage({ viewport: { width: 768, height: 1024 }, hasTouch: true })
  try {
    assert.equal((await page.goto(base)).status(), 200)
    await page.locator('.loading').waitFor({ state: 'hidden' })
    await page.getByRole('link', { name: 'Abrir plano de asientos', exact: true }).tap()
    const panel = page.getByRole('complementary')
    await panel.getByLabel('O ingresa el código de la localidad').fill('A-4-40')
    await panel.getByRole('button', { name: 'Localizar asiento' }).tap()
    await panel.getByText(/A-4-40/).waitFor()
    assert.ok((await page.locator('canvas').boundingBox()).height > 400)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    await page.screenshot({ path: 'test-results/regional-buscador-tablet.png' })
    console.log('768 × 1024, tablet táctil: buscador y espacio del visor verificados.')
  } finally {
    await page.close()
  }
}

async function run() {
  await mkdir('test-results', { recursive: true })
  const browser = await chromium.launch({
    executablePath: process.env.REGIONAL_CHROMIUM,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  })
  try {
    await check(browser, false)
    await check(browser, true)
    await tablet(browser)
  } finally {
    await browser.close()
  }
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
