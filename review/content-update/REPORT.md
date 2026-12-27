# Content update report

Three fillers are gone, two builds are new, and three builds now credit beewiks. The build passes: valid HTML on 13 pages, no
dead links, budgets met.

## What changed

1. **Removed:** The Office, Joey & Chandler's Apartment and Central Perk, with their photos, their three props and the whole
   `spotted` kind (filter page, badge, action box, schema). Espresso Lane stays and is still marked as filler.
2. **Countdown to the Yule Ball** (new, freestyle): the owner's build from the Harry Potter Advent Calendar, set 75981. Blue
   room, snowflake, castle scene.
3. **Hogwarts Express** (new): design by beewiks, MOC-41991, from set 75955. Yellow room, a puff of steam, plain wall.
4. **After Hours at Hogwarts:** now credits beewiks, MOC-37493, and links to the plans. No longer freestyle.
5. **Lunar Space Station:** now credits beewiks, MOC-35059. The bricks line says Mars Research Shuttle, 60226, plus some
   spares, and the story says the design calls for another set.
6. **Home:** same three builds, same hero picture. The intro said "I take a big set…", which is no longer true for most of
   the wall, so it now says "Take a big set…".

## Decisions

- **One kind for every design by somebody else.** `paid` became `credited` ("By others" in the filter), with one layout and an
  optional price. Without a price the badge says "Plans by beewiks" and nothing on the page says paid or free. To change it,
  add one line, `price: paid` or `price: free`, to the build's `index.md`. Pirates has `price: paid` and still says so.
- **A price on any other kind stops the build,** so it cannot be added in the wrong place.
- **Old addresses give a 404:** the three removed builds, `/builds/kind/spotted/` and `/builds/kind/paid/`. No redirects.
- **"Two passengers", not "two students"** in the train carriage: one of them has stubble.
- **Photos:** straightened, haze from the glass reduced, brightened to match the others. On the train photo, reflections on the
  empty black liner at the right edge were darkened. No bricks were painted over. The white light spot at the bottom of the
  train photo and faint coloured reflections on the green wall are still there.

## Checked

- 12 pages at 360, 390, 768, 900, 1024, 1440 and 1920 px: no sideways scrolling, no cut-off prop, no touch target under 44 px,
  exactly one hidden brick, no running animation with reduced motion.
- The lift on both new builds, with and without JavaScript, at 390 and 1440 px.
- `price: paid`, `price: free` and a new build from `npm run new -- … --kind credited`, all in a throwaway copy.

First load on a 390 px phone at 3x density, in Playwright's Chromium, in KB. No layout shift on any page.

| Page | Before | Now |
|---|---|---|
| Home | 316.6 | **316.6** |
| Gallery | 314.9 | **318.8** |
| Countdown to the Yule Ball | – | **254.2** |
| Hogwarts Express | – | **229.9** |
| After Hours at Hogwarts | 211.2 | **211.3** |
| Lunar Space Station | – | **271.1** |

The raw numbers, including 1440 px, are in `measurements.json`.

## Still open

- **Lunar Space Station, for the owner to check:** the second photo shows a box that clearly reads 60227, Lunar Space Station,
  while the page says the bricks came from 60226. The caption only names the box in the picture. If the bricks did come from
  60227, the `set` line and the second story paragraph need changing.
- **Prices of the three beewiks designs** were not looked up, and the Rebrickable links were not opened.
- **Not tested:** Safari, Firefox and a real phone.
