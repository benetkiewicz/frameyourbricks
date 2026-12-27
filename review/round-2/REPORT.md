# Round 2 report

All 15 items are in. The build passes its checks: valid HTML on 15 pages, no dead links, budgets met.

## What changed, item by item

1. **Peek inside.** On freestyle and spotted pages the button takes the lift to the top floor and moves focus to that
   lift button. Without JavaScript it goes to the floor stories. The label is now just "Peek inside", on one line.
2. **Floor-story links work without JavaScript.** Each one is a real `#ride-top`, `#ride-middle` or `#ride-ground` link
   and the lift reacts through `:target`. A shared link such as `/builds/after-hours-at-hogwarts/#ride-middle` opens on
   that floor.
3. **Lift controls and caption are one unit.** On desktop the button panel stands on the caption strip, which runs under
   the photo and the panel. On phones the caption is the top bar of the panel.
4. **View full size.** The step 10 picture links to the full-resolution file, with a yellow "View full size" tag at both
   widths.
5. **Phone filters.** "All" takes a full row, the other four a 2 x 2 grid. All are at least 44 px high.
6. **Hero.** Both dimension lines say "25 cm" and the depth is a slanted sticker, "Only a few studs deep". The right edge
   has more room and the lift shaft starts below the hero. On phones the nameplates stop short of the screen edge.
7. **Rooms are places.** Flat background scenes: a street with a lamp post and a tram, a castle with towers and a moon, a
   harbour with a mast and waves. A spilling mug, a ghost and a tentacle each cross a slab into the next room. The big
   numerals are gone. `scene` is an optional field; without it the room stays plain.
8. **Slabs.** Lower, wider studs with rounded top corners and a thin highlight. The "How it works" steps use the same studs.
9. **Gallery.** Each desktop row is a coloured room on a slab, in the same order and with the same mixed frame sizes. On
   phones each build has a band in its own colour and the frames alternate left and right. The spotted builds got a paper
   plane, a mug, an astronaut and a rubber duck.
10. **Delight.** Lift doors close and open in 0.56 s, in CSS only. Props answer hover and keyboard focus: the owl blinks,
    the awning flaps, the ghost sinks. The shaft has a passenger and stops R, 3, 2, 1, B. A small red brick hides on every
    page and the basement asks "Did you find it?".
11. **Gallery weight.** Image widths are capped at 480, 720 and 960 px, and the 350 KB limit now also fails the build for
    the gallery. After scrolling through it on a phone: 314.6 KB, was 384.3.
12. **More screenshots.** `lift-middle-*`, `build-spotted-*` and `gallery-spotted-*`, each at both widths.
13. **`og:type`.** Only build pages say `article`. Filter pages, the gallery and home say `website`.
14. **Build page details.** Without a secondary photo, "Where it came from" is a compact strip. "A framed LEGO® build" is
    gone from Hogwarts and LEGO® is in the story. "Next door" prefers owner builds, shows badges and has tinted shadows.
15. **"How it works" intro card** has a hard ink shadow and a slight tilt.

## Measured transfer, 390 px phone at 3x density

Real downloads in Playwright's Chromium from a local brotli server, in KB. JavaScript (0.3 KB) is inside the HTML.

| Page | HTML | CSS | Font | Images | First load | After scrolling | CLS |
|---|---|---|---|---|---|---|---|
| Home | 6.6 | 6.1 | 13.2 | 290.3 | **316.2** | 316.2 | 0 |
| Gallery | 4.1 | 6.1 | 13.2 | 268.7 | **292.2** | 314.6 | 0 |
| Gallery, spotted filter | 3.0 | 6.1 | 13.2 | 131.5 | **153.8** | 153.8 | 0 |
| Free (Saturday) | 4.1 | 6.1 | 13.2 | 270.1 | **293.6** | 293.6 | 0 |
| Freestyle (Hogwarts) | 3.8 | 6.1 | 13.2 | 220.9 | **244.2** | 244.2 | 0 |
| Paid (Pirates) | 3.9 | 6.1 | 13.2 | 261.0 | **284.3** | 284.3 | 0 |
| Spotted (Central Perk) | 3.5 | 6.1 | 13.2 | 137.2 | **160.2** | 160.2 | 0 |

The raw numbers, including 1440 px, are in `measurements.json`.

## Checks

- **Budget: passes.** Home 314.5 of 350 KB, gallery 312.5 of 350 KB, hero slices 80.3 of 150 KB, CSS 6.0 of 15 KB,
  JavaScript 0.3 of 4 KB, one font of two. These come from the build, which counts every image on the page.
- **HTML validator: passes** on all 15 pages.
- **Scripted in Chromium, passed:** the lift, all three floor links and Peek inside without JavaScript; Peek inside with
  focus, arrow keys, clicking the photo, a floor link in the address and the full-size file at 1440 and 390 px.
- **Reduced motion:** no animation runs, and there are no doors and no shaft. With normal motion nothing on the home page
  moves by itself.
- **Widths:** no sideways scrolling at 360, 768, 900, 1024, 1440 and 1920 px on home, gallery, spotted filter, the three
  owner pages and 404. No target under 44 px on the pages in this pack.

## Decisions

- **Doors only move after a press.** On page load they stay open, so they never delay the first look at a photo.
- **No lift button is checked in the HTML.** That is what lets the no-JavaScript floor links work. A script checks "Whole
  frame", or the floor in the address.
- **The Apartment wall is now blue.** A yellow duck on a yellow wall was hard to see.
- **The hidden brick looks different from the props:** it is red and has eyes. The loose brick on Espresso Lane is green
  so nobody counts it.
- **The shaft shows from 1440 px up,** where the margin has room for it, and only in browsers with scroll-driven animation.

## Known gaps

- Tested in Chromium only. Not tried in Safari, Firefox or on a real phone.
- The lift zooms into 1600 px masters, so zoomed floors are slightly soft on large or dense screens.
- The photographers of the four spotted builds are still unknown, so those pages credit nobody by name.
- `npm audit` lists advisories in Astro's build-time dependencies. None of that code reaches the published site.
