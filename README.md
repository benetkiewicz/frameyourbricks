# Frame Your Bricks

The website at [frameyourbricks.com](https://frameyourbricks.com): LEGO sets rebuilt a few studs deep, in a picture frame.
Every page is plain HTML made by [Astro](https://astro.build). There is no database, no server and no login.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.23.4 or newer.

```powershell
npm install
npm run dev        # http://localhost:4321, updates while you type
npm run build      # makes dist/ and runs every check; this is what Vercel runs
npm run preview    # shows the finished dist/
```

## Add a build

1. **Create the page.** Pick a kind: `free`, `freestyle`, `paid` or `spotted`.

   ```powershell
   npm run new -- castle-kitchen --kind freestyle
   ```

2. **Straighten the photo.** Any phone photo that shows the whole frame will do.

   ```powershell
   npm run straighten -- "C:\Photos\IMG_1234.JPG" castle-kitchen
   ```

   A page opens. Click the four outer corners of the frame, clockwise from the top left, and press **Straighten**. The
   square photo is saved next to your text. Then drag a box around the top, middle and ground floor and press
   **Finish**: the `floors:` text is on your clipboard.

3. **Write.** Open `src/content/builds/castle-kitchen/index.md`, paste the floors and fill in the rest.
4. **Look** at it with `npm run dev`.
5. **Publish.**

   ```powershell
   git add .
   git commit -m "AD-HOC - Add Castle Kitchen"
   git push
   ```

The gallery, filters, sitemap and share image update by themselves, and the home page shows your first three builds by
`order`. If something is missing or misspelled,
the build stops and tells you which file and which field.

### What each kind does

| `kind` | Badge | Big button | Needs |
|---|---|---|---|
| `free` | Free plans | Download the first file | `files`, saved in `public/downloads/<slug>/` |
| `freestyle` | Freestyle · no plans | Peek inside | nothing extra |
| `paid` | Paid plans by … | Get the plans on … | `designer` and `buy` |
| `spotted` | Spotted · photo only | Peek inside | nothing extra |

### All the fields

| Field | Required | Meaning |
|---|---|---|
| `name`, `kind`, `alt`, `summary` | yes | `alt` describes the photo, `summary` is at most 200 characters |
| `photo` | yes | Square photo in the same folder |
| `room` | yes | Wall colour: `pool`, `bubblegum`, `lime` or `sun` |
| `floors` | yes | Exactly three, top to ground: `title`, and optionally `text`, `crop` |
| `order` | no | Lowest first |
| `set` | no | `{ name, number }` of the original set |
| `designer`, `buy` | paid | `{ name, url }` and `{ store, url, mocId }` |
| `pieces`, `steps`, `files`, `note` | no | Shown in the action box. File sizes are read from disk |
| `photos` | no | More pictures: `src`, `alt`, and optionally `caption`, `credit` |
| `prop` | no | Decoration on the frame: `awning`, `owl`, `palm`, `brick`, `mug`, `astronaut`, `duck` or `plane` |
| `scene` | no | Wall drawing behind the frame: `street`, `castle` or `harbour`. Without it the wall stays plain |
| `unframed` | no | `true` draws a frame around a picture that has none |
| `filler` | no | `true` marks a placeholder: listed in the gallery, never on the home page |

A crop is `[left, top, width, height]` in percent of the photo. Make it as wide as the floor: "floor by floor" shows it as
a strip, and the lift fits it to the frame and dims the other floors. Without a crop, a floor is a neat third.

### Remove the filler builds

Five builds are marked `filler: true`: Espresso Lane, The Office, Central Perk, Lunar Space Station, and Joey & Chandler's
Apartment. Delete their folders in `src/content/builds/` (and `public/downloads/espresso-lane/`) and push. An empty
filter disappears by itself.

### Change the big frame on the home page

`src/lib/stack.ts` says which floor of which build goes where.

## Before launch

- [ ] Try the lift in Safari, in Firefox and on a real phone. So far it has only been tested in Chromium.
- [ ] Credit or replace the four spotted photos (The Office, Central Perk, Lunar Space Station, and Joey & Chandler's
      Apartment, all marked `filler: true`). Nobody has given permission to use them yet.
- [ ] Rename the branch `revamp` to `main`.
- [ ] Connect the repository to Vercel and add the domain. The steps are below.

## Put it on Vercel

1. Create an empty GitHub repository and push this one to it. Vercel publishes the `main` branch:

   ```powershell
   git branch -m main
   git remote add origin https://github.com/<you>/<repository>.git
   git push -u origin main
   ```

2. In Vercel choose **Add New > Project** and import the repository. It recognises Astro, so change nothing and press
   **Deploy**.
3. In the project open **Settings > Domains** and add `frameyourbricks.com`.

From then on every push to `main` is live a minute or two later.

## Checks

`npm run build` fails when:

- the home page or the gallery needs more than 350 KB on a phone, hero images more than 150 KB, CSS more than 15 KB, JavaScript
  more than 4 KB, or there are more than two font files;
- the HTML is invalid, a link is dead, an image has no dimensions, or a page shares its title or description;
- a build has a missing or impossible field.

`npm run review -- review/round-1` takes full-page screenshots and measures real downloads in Playwright's own Chromium.
The first time, run `npx playwright-core install chromium-headless-shell`.

## Where things are

| Path | What |
|---|---|
| `src/content/builds/` | One folder per build: text and photos |
| `public/downloads/` | Instructions, models and parts lists |
| `src/styles/site.css` | All the styling |
| `src/components/Lift.astro` | The photo with floor buttons (works without JavaScript) |
| `src/lib/image-service.ts` | Cuts floors out of a photo during the build |
| `scripts/` | The commands above |

The signage font is a subset of Bowlby One, renamed as its licence asks (`src/fonts/bowlby-one-LICENSE.txt`).
