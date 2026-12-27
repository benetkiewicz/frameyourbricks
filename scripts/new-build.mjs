// npm run new -- my-slug --kind free|freestyle|credited
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

const { values, positionals } = parseArgs({ allowPositionals: true, options: { kind: { type: 'string', default: 'freestyle' } } })
const [slug] = positionals
const extras = {
  free: `pieces: 100
steps: 10
files:            # put these in public/downloads/${slug}/, the first one becomes the big button
  - { file: ${slug}.pdf, label: Building instructions }
note: One thing to watch out for.
`,
  freestyle: '',
  credited: `designer: { name: Designer }
plans: { store: Rebrickable, url: "https://rebrickable.com/", mocId: MOC-00000 }
# price: paid     # or free. Leave it out while you do not know
`,
}
if (!/^[a-z0-9-]+$/.test(slug ?? '') || slug === 'kind' || !(values.kind in extras)) {
  console.error('Usage: npm run new -- my-slug --kind free|freestyle|credited')
  process.exit(1)
}
const folder = `src/content/builds/${slug}`
if (existsSync(`${folder}/index.md`)) {
  console.error(`${folder}/index.md already exists`)
  process.exit(1)
}
mkdirSync(folder, { recursive: true })
writeFileSync(`${folder}/index.md`, `---
name: ${slug.split('-').map(w => w[0]?.toUpperCase() + w.slice(1)).join(' ')}
kind: ${values.kind}
order: 0          # lowest number comes first
room: pool        # pool, bubblegum, lime or sun
set: { name: Name of the set, number: "00000" }   # delete this line if there is no set
photo: ./photo.jpg
alt: "What the photo shows, for people who cannot see it."
summary: "One or two sentences for the home page, 200 characters at most."
search:           # what Google and shared links show: set number first, then what the visitor gets
  title: "LEGO® 00000 Name of the Set in a Photo Frame"
  description: "What the build is, which set it uses and whether there are plans. 165 characters at most."
floors:           # crop is [left, top, width, height] in percent; npm run straighten writes it for you
  - title: Top floor
    text: What happens here.
    crop: [6, 6, 88, 30]
  - title: Middle floor
    text: What happens here.
    crop: [6, 35, 88, 30]
  - title: Ground floor
    text: What happens here.
    crop: [6, 64, 88, 30]
${extras[values.kind]}---
The longer story for the build page.
`)
console.log(`Created ${folder}/index.md\nNext: npm run straighten -- <photo> ${slug}`)
