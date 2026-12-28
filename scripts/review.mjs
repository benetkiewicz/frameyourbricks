// Screenshots and measured page weights of the built site: npm run review -- review/round-1
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import sharp from 'sharp'
import { serve } from './serve.mjs'

const out = process.argv[2] ?? 'review/latest'
const PAGES = {
  home: '/',
  gallery: '/builds/',
  guide: '/guides/lego-ikea-sannahed-frame/',
  about: '/about/',
  yule: '/builds/countdown-to-the-yule-ball/',
  express: '/builds/hogwarts-express/',
  hogwarts: '/builds/after-hours-at-hogwarts/',
  station: '/builds/lunar-space-station/',
  pirates: '/builds/pirates-of-barracuda-bay/',
  saturday: '/builds/saturday-at-espresso-lane/',
  'gallery-credited': '/builds/kind/credited/',
}
const LIFT_SCREENSHOTS = { yule: 'Middle', express: 'Top' }
await mkdir(out, { recursive: true })
const site = await serve()
// Playwright's own headless shell. Never set `channel`: installed Chrome and Edge are off limits here.
const browser = await chromium.launch()
const kind = r => ({ document: 'html', stylesheet: 'css', script: 'js', font: 'fonts', image: 'images' })[r] ?? 'other'

async function visit(name, path, width) {
  const phone = width < 600
  const context = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: phone ? 3 : 1, isMobile: phone, hasTouch: phone })
  const page = await context.newPage()
  const problems = []
  page.on('pageerror', e => problems.push(e.message))
  page.on('console', m => m.type() === 'error' && problems.push(m.text()))
  const cdp = await context.newCDPSession(page)
  await cdp.send('Network.enable')
  const types = new Map()
  const bytes = { html: 0, css: 0, js: 0, fonts: 0, images: 0, other: 0 }
  cdp.on('Network.responseReceived', e => types.set(e.requestId, kind(e.type.toLowerCase())))
  cdp.on('Network.loadingFinished', e => { bytes[types.get(e.requestId) ?? 'other'] += e.encodedDataLength })
  await page.addInitScript(() => {
    window.seen = { cls: 0, lcp: '' }
    new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) window.seen.cls += e.value })).observe({ type: 'layout-shift', buffered: true })
    new PerformanceObserver(l => l.getEntries().forEach(e => { window.seen.lcp = e.element?.tagName + ' ' + (e.url.split('/').pop() || '') })).observe({ type: 'largest-contentful-paint', buffered: true })
  })
  await page.goto(site.url + path, { waitUntil: 'networkidle' })
  const first = { ...bytes }
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < height; y += 700) {
    await page.evaluate(top => window.scrollTo(0, top), y)
    await page.waitForTimeout(60)
  }
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {}))))
  const { cls, lcp, overflow, small } = await page.evaluate(() => ({
    ...window.seen,
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    small: [...document.querySelectorAll('a,button,label')]
      .filter(e => !e.closest('p, dd, .skip') && e.getBoundingClientRect().height && Math.min(e.getBoundingClientRect().height, e.getBoundingClientRect().width) < 44)
      .map(e => e.textContent.trim().slice(0, 30)),
  }))
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(900)
  const shot = await page.screenshot({ fullPage: true, animations: 'disabled' })
  await sharp(shot).resize({ width: phone ? 780 : width }).png({ palette: true, quality: 90 }).toFile(`${out}/${name}-${width}.png`)
  if (LIFT_SCREENSHOTS[name]) {
    await page.locator('.panel label', { hasText: LIFT_SCREENSHOTS[name] }).click()
    await page.locator('.lift').scrollIntoViewIfNeeded()
    await page.waitForTimeout(1200)
    await sharp(await page.screenshot()).resize({ width: phone ? 780 : width }).png({ palette: true, quality: 90 }).toFile(`${out}/lift-${name}-${width}.png`)
  }
  await context.close()
  return { page: name, width, first, scrolled: { ...bytes }, cls: +cls.toFixed(4), lcp, overflow, small, problems }
}

try {
  const results = await Promise.all(Object.entries(PAGES).flatMap(([name, path]) => [1440, 390].map(w => visit(name, path, w))))
  await writeFile(`${out}/measurements.json`, JSON.stringify(results, null, 2) + '\n')
  const kb = n => (n / 1024).toFixed(1)
  const total = b => Object.values(b).reduce((x, y) => x + y)
  for (const r of results) {
    const f = r.first
    console.log(`${r.page} ${r.width}: html ${kb(f.html)} css ${kb(f.css)} js ${kb(f.js)} fonts ${kb(f.fonts)} images ${kb(f.images)} = ${kb(total(f))} KB first load, ${kb(total(r.scrolled))} KB after scrolling; CLS ${r.cls}; LCP ${r.lcp}; overflow ${r.overflow}`, r.small.length ? r.small : '', r.problems.length ? r.problems : '')
  }
} finally {
  await browser.close()
  site.close()
}
