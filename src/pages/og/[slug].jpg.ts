import type { APIRoute } from 'astro'
import sharp from 'sharp'
import { allBuilds, floorsOf, ROOM_HEX, tiltOf, type Build } from '../../lib/builds'
import { STACK } from '../../lib/stack'

const WIDTH = 1200
const HEIGHT = 630
const INK = '#17130f'

// Astro keeps the path of the original next to the metadata, but leaves it out of the public type.
const original = (build: Build) => (build.data.photo as unknown as { fsPath: string }).fsPath

async function floorSlice(build: Build, floor: number, width: number) {
  const [x, y, w, h] = floorsOf(build)[floor].crop.map(v => v / 100)
  const { width: side } = await sharp(original(build)).metadata()
  const px = (v: number) => Math.floor(v * side)
  return sharp(original(build)).extract({ left: px(x), top: px(y), width: px(w), height: px(h) }).resize({ width }).toBuffer({ resolveWithObject: true })
}

async function stackPhoto(builds: Build[]) {
  const slices = await Promise.all(STACK.map(s => floorSlice(builds.find(b => b.id === s.slug)!, s.floor, 520)))
  let top = 24
  const layers = slices.map(({ data, info }) => {
    const layer = { input: data, left: 24, top }
    top += info.height + 12
    return layer
  })
  return sharp({ create: { width: 568, height: top + 12, channels: 3, background: INK } }).composite(layers).png().toBuffer()
}

async function card(photo: Buffer, background: string, tilt: number) {
  const hung = await sharp(photo).resize({ height: 500 }).ensureAlpha().rotate(tilt, { background: '#0000' }).png().toBuffer({ resolveWithObject: true })
  const left = Math.round((WIDTH - hung.info.width) / 2)
  const studs = Array.from({ length: 25 }, (_, i) => `<rect x="${i * 48 + 7}" y="585" width="34" height="16" rx="4"/>`).join('')
  const slab = Buffer.from(`<svg width="${WIDTH}" height="${HEIGHT}"><g fill="${INK}"><rect y="594" width="${WIDTH}" height="36"/>${studs}</g></svg>`)
  const shadow = await sharp(hung.data).linear([0, 0, 0, 0.45], [23, 19, 15, 0]).png().toBuffer()
  return sharp({ create: { width: WIDTH, height: HEIGHT, channels: 3, background } })
    .composite([{ input: slab }, { input: shadow, left: left + 18, top: 38 }, { input: hung.data, left, top: 20 }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer()
}

export async function getStaticPaths() {
  const builds = await allBuilds()
  return [{ params: { slug: 'home' }, props: { builds } }, { params: { slug: 'sannahed-guide' }, props: { guide: true } }, ...builds.map(build => ({ params: { slug: build.id }, props: { build } }))]
}

export const GET: APIRoute<{ build?: Build; builds?: Build[]; guide?: boolean }> = async ({ props }) => {
  const image = props.guide
    ? await sharp(await card(await sharp('src/assets/guide/fitted.jpg').toBuffer(), ROOM_HEX.lime, -2))
        .composite([{ input: 'src/assets/guide/share-lettering.png' }])
        .jpeg({ quality: 82, mozjpeg: true })
        .toBuffer()
    : props.build
    ? await card(await sharp(original(props.build)).toBuffer(), ROOM_HEX[props.build.data.room], tiltOf(props.build))
    : await card(await stackPhoto(props.builds!), ROOM_HEX.sun, -2)
  return new Response(new Uint8Array(image), { headers: { 'content-type': 'image/jpeg' } })
}
