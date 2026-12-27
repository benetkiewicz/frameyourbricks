import type { LocalImageService } from 'astro'
import sharpService from 'astro/assets/services/sharp'
import sharp from 'sharp'

// Astro can only crop around a focal point, and floors need an exact rectangle. The rectangle travels in
// `position` ("crop:x,y,w,h" in percent) because that option is already part of the cache key and the dev URL.
export const cropPosition = (crop: readonly number[]) => `crop:${crop.join(',')}`

const service: LocalImageService = {
  ...sharpService,
  async transform(input, options, config, logger) {
    const position = String(options.position ?? '')
    if (!position.startsWith('crop:')) return sharpService.transform(input, options, config, logger)
    const [x, y, w, h] = position.slice(5).split(',').map(n => Number(n) / 100)
    const { width, height } = await sharp(input).metadata()
    const cropped = await sharp(input)
      .extract({
        left: Math.round(x * width),
        top: Math.round(y * height),
        width: Math.floor(w * width),
        height: Math.floor(h * height),
      })
      .png({ compressionLevel: 1 })
      .toBuffer()
    return sharpService.transform(cropped, { ...options, position: undefined }, config, logger)
  },
}
export default service
