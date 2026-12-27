import { statSync } from 'node:fs'
import { getCollection, type CollectionEntry } from 'astro:content'

export type Build = CollectionEntry<'builds'>
export type Kind = Build['data']['kind']
export type Rect = readonly [number, number, number, number]

export const SITE = 'https://frameyourbricks.com'
export const KINDS: Record<Kind, { filter: string; heading: string; intro: string }> = {
  free: { filter: 'Free plans', heading: 'Free plans', intro: 'My own designs. Download the files, dig out your bricks and build one tonight.' },
  freestyle: { filter: 'Freestyle', heading: 'Freestyle builds', intro: 'Made up on the spot, one brick after another. No plans, plenty to look at.' },
  paid: { filter: 'Paid plans', heading: 'Paid plans', intro: 'Designs by other builders that I bought, built and hung on my own wall.' },
  spotted: { filter: 'Spotted', heading: 'Spotted in the wild', intro: 'Other people’s frames, found online. Photos only.' },
}
export const ROOM_HEX = { pool: '#2cc0d3', bubblegum: '#ff8fc0', lime: '#a6d82b', sun: '#ffc914' } as const
export const FLOORS = ['Top', 'Middle', 'Ground'] as const
const NEAT_THIRDS: Rect[] = [[6, 6, 88, 30], [6, 35, 88, 30], [6, 64, 88, 30]]

export const buildUrl = (build: Build) => `/builds/${build.id}/`
export const allBuilds = async () => (await getCollection('builds')).sort((a, b) => a.data.order - b.data.order)
export const ownBuilds = async () => (await allBuilds()).filter(b => !b.data.filler)

export const badgeText = ({ data }: Build) =>
  ({
    free: 'Free plans',
    freestyle: 'Freestyle · no plans',
    paid: `Paid plans by ${data.designer?.name}`,
    spotted: 'Spotted · photo only',
  })[data.kind]

export function floorsOf(build: Build) {
  return build.data.floors.map((floor, i) => {
    return { ...floor, crop: floor.crop ?? NEAT_THIRDS[i], level: FLOORS[i], key: FLOORS[i].toLowerCase() }
  })
}

/** CSS variables for one lift stop: a transform that fits the floor to a square photo, and where the floor then starts and ends. */
export function stopStyle(key: string, [x, y, w, h]: Rect) {
  const scale = Math.min(100 / w, 100 / h)
  const shift = (start: number, size: number) => Math.min(0, Math.max(100 - 100 * scale, 50 - scale * (start + size / 2)))
  const from = shift(y, h) + scale * y
  return [
    `--${key}:translate(${shift(x, w).toFixed(2)}%, ${shift(y, h).toFixed(2)}%) scale(${scale.toFixed(3)})`,
    `--${key}-above:${from.toFixed(2)}%`,
    `--${key}-below:${(100 - from - scale * h).toFixed(2)}%`,
  ].join(';')
}

// Looks random, but a build always gets the same answer.
const pick = <T,>(build: Build, options: readonly T[]) => options[[...build.id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % options.length]
export const tiltOf = (build: Build) => pick(build, [-2.2, 1.8, -1.4, 2.6, -2.8, 1.2, -1.8, 2.2])
export const hidingPlaceOf = (build: Build) => pick(build, ['top-window', 'front-door', 'action-box', 'next-door', 'ground-window'] as const)

export function filesOf(build: Build) {
  return build.data.files.map(({ file, label }) => {
    const bytes = statSync(`public/downloads/${build.id}/${file}`).size
    const size = bytes > 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.ceil(bytes / 1e3)} KB`
    return { label, href: `/downloads/${build.id}/${file}`, type: file.split('.').pop()!.toUpperCase(), size }
  })
}
