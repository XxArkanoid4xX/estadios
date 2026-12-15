const assert = require('node:assert/strict')
const { mkdir } = require('node:fs/promises')
const { chromium } = require('playwright')

const base = process.argv[2] ?? 'http://127.0.0.1:4175/'
const film = '/presentacion/estadio-regional.mp4'
const screens = [
  { name: 'escritorio', width: 1440, height: 900, touch: false },
  { name: 'tablet', width: 768, height: 1024, touch: true },
  { name: 'movil', width: 390, height: 844, touch: true },
]

async function check(browser, { name, width, height, touch }) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: width < 600,
    reducedMotion: 'reduce',
  })
  const errors = []
  const requested = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === film) requested.push(request.url())
  })
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + response.url())
  })
  try {
    const action = (target) => touch ? target.tap() : target.press('Enter')
    const direct = name === 'tablet'
    assert.equal((await page.goto(direct ? new URL('#presentacion', base).href : base)).status(), 200)
    await page.locator('.loading').waitFor({ state: 'hidden', timeout: 35000 })
    const canvas = page.locator('canvas')
    assert.ok(await canvas.evaluate((element) => !!element.getContext('webgl2')))
    if (!direct) await action(page.getByRole('link', { name: 'Ver video' }))

    const section = page.getByRole('region', { name: 'El estadio, desde una nueva perspectiva' })
    await section.waitFor()
    const player = section.locator('video')
    await page.waitForFunction(() => {
      const top = document.getElementById('presentacion').getBoundingClientRect().top
      return top < innerHeight / 2 && top >= -2
    })
    assert.equal(new URL(page.url()).hash, '#presentacion')
    assert.equal(await page.locator('video').count(), 1)
    assert.equal(await player.getAttribute('src'), film)
    const posterAndPlayer = await player.evaluate(async (video) => {
      const poster = new Image()
      poster.src = video.poster
      await poster.decode()
      return [poster.naturalWidth, poster.naturalHeight, video.paused, video.autoplay, video.preload]
    })
    assert.deepEqual(posterAndPlayer, [720, 1280, true, false, 'none'])
    assert.deepEqual(requested, [])
    const box = await player.boundingBox()
    assert.ok(Math.abs(box.width / box.height - 9 / 16) < 0.01)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.screenshot({ path: 'test-results/regional-video-' + name + '.png' })

    await action(section.getByRole('button', { name: 'Reproducir video' }))
    await page.waitForFunction(() => document.querySelector('video').currentTime > .35, null, { timeout: 20000 })
    assert.deepEqual(
      await player.evaluate((video) => ([
        video.videoWidth, video.videoHeight, video.duration, video.controls, video.playsInline,
        video.muted, video.error?.code ?? null,
      ])),
      [1080, 1920, 78, true, true, false, null],
    )
    assert.ok(requested.length > 0)
    await player.evaluate((video) => {
      video.pause()
      video.volume = .45
      video.currentTime = 49
    })
    await page.waitForFunction(() => {
      const video = document.querySelector('video')
      return !video.seeking && video.readyState >= 2 && video.currentTime === 49
    })
    assert.deepEqual(await player.evaluate((video) => [video.paused, video.volume]), [true, .45])
    await player.screenshot({ path: 'test-results/regional-video-49s-' + name + '.png' })

    await action(section.getByRole('link', { name: 'Volver al visor 3D' }))
    assert.equal(new URL(page.url()).hash, '#explorar')
    const aerial = page.getByRole('button', { name: 'Vista aérea', exact: true })
    await action(aerial)
    assert.equal(await aerial.getAttribute('aria-pressed'), 'true')
    assert.deepEqual(errors, [])
    console.log(name + ': portada, reproducción, volumen, avance y regreso al visor verificados.')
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
    for (const screen of screens) await check(browser, screen)
  } finally {
    await browser.close()
  }
}

run().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
