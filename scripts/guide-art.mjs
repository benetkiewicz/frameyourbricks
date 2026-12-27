// Draws the printable life-size fit sheet and the lettering on the share image: npm run guide-art
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { BUILD, FIT_SHEET, FRAME } from '../src/lib/frame.ts'

const INK = '#17130f'
const TOP = 9
const ticks = (count, step, draw) => Array.from({ length: count + 1 }, (_, i) => draw(+(TOP + i * step).toFixed(2), i)).join('')
const ruler = (x, title, count, step) => `
  <rect x="${x}" y="${TOP}" width="17" height="${count * step}" fill="#fff4dc" stroke="${INK}" stroke-width=".5"/>
  ${ticks(count, step, (y, i) => `<path d="M${x} ${y}h${i % 5 ? 5 : 9}" stroke="${INK}" stroke-width="${i % 5 ? 0.3 : 0.6}"/>${i % 5 ? '' : `<text x="${x + 10}" y="${y + (i === 0 ? 4.4 : i === count ? -1.6 : 1.3)}" font-size="4">${i}</text>`}`)}
  <text x="${x}" y="${TOP - 3}" font-size="4">${title}</text>`
const side = 58
const fullDepth = BUILD.depth + BUILD.wheels
const bottom = TOP + FRAME.inner

// Centred on A4, so that US Letter, which is 18 mm shorter, cuts nothing off either.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="190mm" height="262mm" viewBox="0 0 190 262" font-family="system-ui, sans-serif" font-weight="700" fill="${INK}">
  ${ruler(0, `${BUILD.studsWide} studs`, BUILD.studsWide, 8)}
  ${ruler(26, `${BUILD.bricksHigh} bricks`, BUILD.bricksHigh, 9.6)}
  <rect x="${side}" y="${TOP}" width="${FRAME.lining}" height="${FRAME.inner}" fill="none" stroke="${INK}" stroke-width="1"/>
  <rect x="${side}" y="${bottom - BUILD.height}" width="${fullDepth}" height="${BUILD.height}" fill="#a6d82b" stroke="${INK}" stroke-width=".5"/>
  ${BUILD.floors.map(({ from }) => `<path d="M${side + BUILD.wheels} ${bottom - from - 1.6}h${BUILD.depth}" stroke="${INK}" stroke-width="3.2"/>`).join('')}
  <text x="${side}" y="${TOP - 3}" font-size="4">Window</text>
  <text x="${side + FRAME.lining}" y="${TOP - 3}" text-anchor="end" font-size="4">Back</text>
  <text transform="translate(${side - 6} ${TOP + 11}) rotate(90)" font-size="4" dominant-baseline="middle">Front of the build here</text>
  <path d="M${side - 9} ${TOP + 5}h8m-2 -2l2 2 -2 2" fill="none" stroke="${INK}" stroke-width=".8"/>
  <text transform="translate(${side + fullDepth / 2 + 2} ${TOP + 138}) rotate(-90)" text-anchor="middle" font-size="4.5">My build with wheels: ${Math.round(fullDepth)} mm</text>
  <text transform="translate(${side + (fullDepth + FRAME.lining) / 2 + 2} ${TOP + 138}) rotate(-90)" text-anchor="middle" font-size="5">Room to spare</text>
  <g transform="translate(120 ${TOP})">
    <text y="9" font-size="12" font-weight="900">Will it</text><text y="21" font-size="12" font-weight="900">fit?</text>
    <g font-size="4" font-weight="400">
      ${['A life-size fit sheet for the', `25 × 25 cm IKEA SANNAHED`, `frame, article ${FRAME.article}.`, '', 'Print at 100%, not “fit to page”.', 'Then check this line:'].map((line, i) => `<text y="${32 + i * 6}">${line}</text>`).join('')}
    </g>
    <path d="M0 74h64M0 70v8M64 70v8${Array.from({ length: 7 }, (_, i) => `M${(i + 1) * 8} 72v2`).join('')}" stroke="${INK}" stroke-width=".8"/><text x="32" y="84" text-anchor="middle" font-size="4">64 mm = 8 studs</text>
    <text x="32" y="89.500" text-anchor="middle" font-size="3.400" font-weight="400">Two 2 × 4 bricks, end to end</text>
    <g font-size="4" font-weight="400">
      ${['1. Hold your build to the rulers.', `${BUILD.studsWide} studs and ${BUILD.bricksHigh} bricks are both`, '24 cm. That size fits.', '', '2. Lay it on its side. Put the bit that', 'sticks out most on the left edge.', 'The back of your build should stay', 'inside the black outline.', '', `My lining measured about ${FRAME.lining} mm.`, 'Check yours too.'].map((line, i) => `<text y="${104 + i * 6}">${line}</text>`).join('')}
    </g>
    <text y="186" font-size="4">frameyourbricks.com</text>
    <g font-size="2.8" font-weight="400">
      ${['A fan project. LEGO® is a trademark of the', 'LEGO Group, SANNAHED is an IKEA product.', 'Neither sponsors or endorses this sheet.'].map((line, i) => `<text y="${194 + i * 4}">${line}</text>`).join('')}
    </g>
  </g>
</svg>`

// Never set `channel`: installed Chrome and Edge are off limits here.
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  await page.setContent(`<!doctype html><html lang="en"><title>SANNAHED fit sheet for LEGO builds | Frame Your Bricks</title><style>@page{size:A4;margin:0}body{margin:17mm 10mm 0}svg{display:block}</style>${svg}</html>`)
  await page.pdf({ path: `public${FIT_SHEET}`, preferCSSPageSize: true, printBackground: true, tagged: true })

  // Drawn here because the image library that makes the share images cannot use the signage font.
  const font = readFileSync('src/fonts/signage.woff2').toString('base64')
  await page.setViewportSize({ width: 1200, height: 630 })
  await page.setContent(`<!doctype html><style>
    @font-face{font-family:Signage;src:url(data:font/woff2;base64,${font})}
    body{margin:0;color:${INK};font-family:Signage}
    h1{position:absolute;left:44px;top:96px;margin:0;font:400 124px/1 Signage}
    p{position:absolute;right:36px;top:226px;margin:0;padding:12px 20px 16px;border:5px solid;background:#fffdf5;box-shadow:9px 9px 0 ${INK};font-size:35px;line-height:1.25;rotate:4deg}
  </style><h1>Will<br>it<br>fit?</h1><p>SANNAHED<br>25 × 25 cm</p>`)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: 'src/assets/guide/share-lettering.png', omitBackground: true })
} finally {
  await browser.close()
}
console.log(`Saved public${FIT_SHEET} and src/assets/guide/share-lettering.png`)
