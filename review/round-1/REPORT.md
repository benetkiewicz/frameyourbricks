# Round 1 report

First full build of the "Brick Block" direction: home, gallery with four filter pages, eight build pages and a 404 page.

## Stack and why

- **Astro 7**, static output. Content collections validate each build file, and the image pipeline makes AVIF, WebP and
  JPEG sizes. Vercel detects it without settings; `vercel.json` only adds trailing slashes, immutable caching for hashed
  files and `nosniff`.
- One hand-written stylesheet, no UI framework, about 0.2 KB of inlined JavaScript. The site works with JavaScript off.
- A small image service on top of Astro's own cuts exact floor rectangles, so one master photo per build feeds everything.
- Dependencies: `astro` and `sharp`; for checks `html-validate`, `node-html-parser` and `playwright-core`.

## Adding a build

1. `npm run new -- my-slug --kind freestyle` creates the content file.
2. `npm run straighten -- photo.jpg my-slug` opens a page: click four corners, drag three floor boxes. It saves the square
   master and puts the floor crops on the clipboard. `--corners` does the same without the page.
3. Fill in the text and push.

I ran this end to end with a throwaway ninth build. The page, gallery entry, filters and share image appeared, and a
`paid` build without its shop link stopped the build with a clear message. The README has the full guide.

## Measured transfer, 390 px phone at 3x density

Real downloads in Playwright's Chromium from a local brotli server, in KB. JavaScript is inside the HTML.

| Page | HTML | CSS | Font | Images | First load | After scrolling | CLS |
|---|---|---|---|---|---|---|---|
| Home | 4.5 | 4.7 | 13.2 | 290.3 | **312.7** | 312.7 | 0 |
| Gallery | 3.3 | 4.7 | 13.2 | 339.2 | **360.4** | 384.3 | 0 |
| Free (Saturday) | 3.6 | 4.7 | 13.2 | 270.1 | **291.7** | 291.7 | 0 |
| Freestyle (Hogwarts) | 3.5 | 4.7 | 13.2 | 216.5 | **237.9** | 237.9 | 0 |
| Paid (Pirates) | 3.5 | 4.7 | 13.2 | 258.0 | **279.5** | 279.5 | 0 |

The raw numbers, including 1440 px, are in `measurements.json`.

## Checks

- **Budget: passes.** `npm run build` counts every image on the page, lazy ones included. Home is 311 of 350 KB, its
  three hero slices together 80 of 150 KB, CSS 4.5 of 15 KB, JavaScript 0.2 of 4 KB, one font file of two.
- **HTML validator: passes.** `html-validate` (standard and accessibility rules) finds nothing on 15 pages. It runs in
  every build, next to checks for dead links, image dimensions, unique titles, canonicals and LEGO® on first mention.
- **By hand:** the lift works with JavaScript off and with arrow keys. No sideways scrolling at 360 (except the 404 page,
  since fixed), 390, 768, 1024, 1440 and 1920 px. No target under 44 px on the five pages above. Ink on every wall colour
  is at least 4.7:1.

## Decisions

- **Masters re-cut.** The prepared Saturday and Pirates photos had a sliver of wall on the right edge. I cut them again
  from the originals with corrected corners, using the new tool. The four spotted photos were straightened too.
- **`zoom` next to `crop`.** A floor is three times wider than tall, so fitting it into the square frame barely zooms.
  `crop` is the wide strip; `zoom` is the squarer scene the lift shows.
- **The home page stops at three owner builds,** lowest `order` first, so a fourth build cannot break the budget.
- **Studs are square-topped,** drawn with a linear gradient. A radial gradient came out as pointed waves.
- **Filter pages live at `/builds/kind/<kind>/`,** so a build can never collide with a filter name.
- **Names on Hogwarts:** only Harry and Dumbledore are named. The others are "a classmate", "a ghost", "the caretaker".
- **Branch:** the work is on `revamp`. The README renames it to `main` when it goes to GitHub.

## Known gaps

- Not deployed, and not tested on a real phone, in Safari or in Firefox. The lift needs `:has()`; an older browser shows
  the whole frame only.
- The gallery's first load (360 KB) is above the home page limit. The brief sets no limit for it, so none is enforced.
- Masters are 1600 px and the lift enlarges up to 2.9 times, so close-ups are a little soft on large or dense screens.
- The photographers of the spotted builds are unknown, so no credit is shown. Worth replacing or clearing before launch.
- `npm audit` reports advisories in packages Astro uses at build time (`css-what`, `domutils` through `svgo`). They are not
  shipped to visitors, and the suggested fix is a downgrade to Astro 5.
- "Where it came from" on Saturday shows an instruction page, the only secondary photo there is.
