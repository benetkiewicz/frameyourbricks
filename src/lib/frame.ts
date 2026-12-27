export const GUIDE_URL = '/guides/lego-ikea-sannahed-frame/'
export const FIT_SHEET = '/downloads/sannahed-fit-sheet.pdf'

/** Millimetres. Outer size, depth and picture space are IKEA's figures, the lining was read off a tape measure. */
export const FRAME = { article: '604.591.18', outer: 270, inner: 250, depth: 60, lining: 50 }

/** Millimetres, taken from the Studio model of Saturday at Espresso Lane. Wheels is how far the cart sticks out in front. */
export const BUILD = {
  studsWide: 30,
  bricksHigh: 25,
  studsDeep: 4,
  width: 240,
  height: 240,
  depth: 32,
  wheels: 6.4,
  floors: [{ from: 0, to: 76.8 }, { from: 76.8, to: 147.2 }, { from: 147.2, to: 217.6 }],
  roof: 220.8,
}
