# Final polish report

All eight points are in. The build passes: valid HTML on 15 pages, no dead links, budgets met.

1. **Lift without JavaScript.** The most recent action now always wins. CSS cannot uncheck a radio button, so on build pages
   without JavaScript the four lift buttons are links, like the floor stories. Tested at both widths by mixing presses and
   story links in six steps. The cost: each press adds a step to the browser's Back history, only without JavaScript.
2. **Props at the edges.** The astronaut moved inward. The palm, awning and paper plane also lean out less on screens up to
   1240 px. No frame prop is cut off on any page at 360, 390, 768, 900, 1024, 1440 or 1920 px.
3. **Hidden brick.** Five hiding places on build pages, chosen from the build's folder name so it never moves. The three
   owner builds each use a different one. On the gallery and its filter pages the brick sits at a different spot on the slab.
4. **Header.** "Builds" is marked as current on filter pages and build pages (`aria-current="true"`), and stays `page` on
   the gallery itself.
5. **Badges** in the colour of their wall turn white, everywhere: gallery rows, phone bands and "Next door".
6. **Scenes on build pages.** Each owner build has its home page scene behind the frame, fainter, and cut off before the text
   and action box. The castle is mirrored so its towers stay behind the frame. No `scene`, plain wall.
7. **Whole floors in the lift.** A floor is about three times wider than tall, so showing all of it means less zoom. The lift
   now fits the full width and dims the other floors, as if only that floor had its lights on. The Pirates middle floor is
   also a little taller, for the pirate in the blue bandana. The other owner crops already covered the full width.
8. **README** has a "Before launch" checklist.

## Decisions

- **The `zoom` field is gone,** also from the five filler builds. They cut floors in half too, and one behaviour is simpler.
- **Smaller photos on build pages.** Less zoom needs fewer pixels, so close-ups are no longer soft and pages got lighter.

## Measured transfer, 390 px phone at 3x density

First load in Playwright's Chromium, in KB. No layout shift and no sideways scrolling on any page.

| Page | Round 2 | Final |
|---|---|---|
| Home | 316.2 | **316.6** |
| Gallery (after scrolling) | 314.6 | **314.9** |
| Free (Saturday) | 293.6 | **259.7** |
| Freestyle (Hogwarts) | 244.2 | **211.2** |
| Paid (Pirates) | 284.3 | **245.8** |
| Spotted (Central Perk) | 160.2 | **160.5** |

The raw numbers, including 1440 px, are in `measurements.json`.

## Still open

The "Before launch" checklist in the README: Safari, Firefox and a real phone, the four spotted photos, the branch name, and
Vercel with the domain.
