// Fails the build when a page is too heavy, invalid, or links to something that does not exist.
// Runs without a browser so it also works on Vercel. `npm run review` measures the same pages in a real one.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { brotliCompressSync } from 'node:zlib'
import { HtmlValidate } from 'html-validate'
import { parse } from 'node-html-parser'

const KB = 1024
const PHONE = { width: 390, density: 3 }
const LIMITS = { page: 350, hero: 150, css: 15, js: 4, fontFiles: 2 }
const LIMITED_PAGES = ['index.html', 'builds/index.html']
const SITE = 'https://frameyourbricks.com'

const problems = []
const pages = readdirSync('dist', { recursive: true, encoding: 'utf8' })
  .map(file => file.replaceAll('\\', '/'))
  .filter(file => file.endsWith('.html'))
  .sort()
const asset = url => join('dist', decodeURIComponent(url.split(/[?#]/)[0]))
const compressed = text => brotliCompressSync(text).length
const urlOf = file => '/' + file.replace(/index\.html$/, '')

/** The file a phone downloads for one <picture>: first source type, smallest candidate that is wide enough. */
function phoneImage(picture) {
  const source = picture.querySelector('source')
  const size = source.getAttribute('sizes').split(',').map(s => s.trim())
    .find(s => !s.startsWith('(') || PHONE.width >= Number(s.match(/min-width:\s*(\d+)px/)[1]))
  const needed = (PHONE.width * parseFloat(size.match(/([\d.]+)vw/)[1]) / 100) * PHONE.density
  const candidates = source.getAttribute('srcset').split(/,\s+/).map(c => c.split(' ')).map(([url, w]) => ({ url, w: parseInt(w) })).sort((a, b) => a.w - b.w)
  const { url } = candidates.find(c => c.w >= needed) ?? candidates.at(-1)
  return { url, bytes: statSync(asset(url)).size, hero: picture.querySelector('img').getAttribute('fetchpriority') === 'high' }
}

const docs = new Map(pages.map(file => {
  const html = readFileSync(join('dist', file), 'utf8')
  return [file, { html, root: parse(html, { comment: false }) }]
}))
const titles = new Map()
const descriptions = new Map()
const rows = []

for (const [file, { html, root }] of docs) {
  const complain = message => problems.push(`${file}: ${message}`)

  const css = root.querySelectorAll('link[rel=stylesheet]').map(l => readFileSync(asset(l.getAttribute('href')), 'utf8')).join('')
  const inline = root.querySelectorAll('script').filter(s => s.getAttribute('type') !== 'application/ld+json')
  const js = inline.map(s => (s.getAttribute('src') ? readFileSync(asset(s.getAttribute('src')), 'utf8') : s.text)).join('')
  const fonts = [...new Set([...css.matchAll(/url\(["']?([^"')]+\.woff2)/g)].map(m => m[1]))]
  const images = new Map(root.querySelectorAll('picture').map(phoneImage).map(i => [i.url, i]))
  const size = {
    html: compressed(html),
    css: compressed(css),
    js: js ? compressed(js) : 0,
    fonts: fonts.reduce((sum, f) => sum + statSync(asset(f)).size, 0),
    hero: [...images.values()].filter(i => i.hero).reduce((sum, i) => sum + i.bytes, 0),
    images: [...images.values()].reduce((sum, i) => sum + i.bytes, 0),
  }
  const jsInline = inline.every(s => !s.getAttribute('src'))
  const total = size.html + size.css + (jsInline ? 0 : size.js) + size.fonts + size.images
  rows.push({ page: urlOf(file), ...Object.fromEntries(Object.entries({ ...size, total }).map(([k, v]) => [k, +(v / KB).toFixed(1)])) })

  if (LIMITED_PAGES.includes(file) && total > LIMITS.page * KB) complain(`${(total / KB).toFixed(1)} KB on a phone, the limit is ${LIMITS.page} KB`)
  if (size.hero > LIMITS.hero * KB) complain(`hero images weigh ${(size.hero / KB).toFixed(1)} KB, the limit is ${LIMITS.hero} KB`)
  if (size.css > LIMITS.css * KB) complain(`CSS is over ${LIMITS.css} KB`)
  if (size.js > LIMITS.js * KB) complain(`JavaScript is over ${LIMITS.js} KB`)
  if (fonts.length > LIMITS.fontFiles) complain(`${fonts.length} font files, the limit is ${LIMITS.fontFiles}`)

  for (const img of root.querySelectorAll('img')) {
    if (!img.getAttribute('width') || !img.getAttribute('height')) complain(`image without dimensions: ${img.getAttribute('src')}`)
  }
  if (root.querySelectorAll('h1').length !== 1) complain('needs exactly one h1')
  const title = root.querySelector('title')?.text
  const description = root.querySelector('meta[name=description]')?.getAttribute('content')
  for (const [seen, value, label] of [[titles, title, 'title'], [descriptions, description, 'meta description']]) {
    if (!value) complain(`no ${label}`)
    if (seen.has(value)) complain(`same ${label} as ${seen.get(value)}`)
    seen.set(value, file)
  }
  const canonical = root.querySelector('link[rel=canonical]')?.getAttribute('href')
  if (file !== '404.html' && canonical !== SITE + urlOf(file)) complain(`canonical is ${canonical}`)
  const card = root.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? ''
  if (!card.startsWith(SITE) || !existsSync(asset(card.slice(SITE.length)))) complain(`Open Graph image is missing: ${card}`)
  for (const script of root.querySelectorAll('script[type="application/ld+json"]')) JSON.parse(script.text)

  const firstLego = root.querySelector('body').structuredText.match(/LEGO®?/)
  if (firstLego && firstLego[0] !== 'LEGO®') complain('the first LEGO on the page needs the ® sign')

  for (const link of root.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href')
    if (/^https?:/.test(href)) continue
    const [path, hash] = href.split('#')
    const target = path ? (path.endsWith('/') ? `${path}index.html`.slice(1) : path.slice(1)) : file
    if (!existsSync(join('dist', decodeURIComponent(target)))) complain(`dead link ${href}`)
    else if (hash && !docs.get(target)?.root.getElementById(hash)) complain(`dead anchor ${href}`)
  }
}

const validator = new HtmlValidate({
  extends: ['html-validate:standard', 'html-validate:a11y'],
  // Purely typographic preferences: Astro decides how void elements and attributes are written.
  rules: { 'void-style': 'off', 'no-trailing-whitespace': 'off', 'long-title': 'off' },
})
for (const [file, { html }] of docs) {
  const report = await validator.validateString(html, file)
  for (const result of report.results) {
    for (const m of result.messages) problems.push(`${file}:${m.line}:${m.column} ${m.ruleId}: ${m.message}`)
  }
}

console.log(`\nPhone page weight in KB (${PHONE.width} px, ${PHONE.density}x screen, every image on the page included)`)
console.table(rows)
if (problems.length) {
  console.error(`${problems.length} problem(s):\n- ${problems.join('\n- ')}`)
  process.exit(1)
}
console.log(`${pages.length} pages: valid HTML, all links work, budget met.`)
