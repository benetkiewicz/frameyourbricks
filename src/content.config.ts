import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const rect = z
  .tuple([z.number(), z.number(), z.number(), z.number()])
  .refine(([x, y, w, h]) => x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 100 && y + h <= 100, {
    message: 'A crop is [left, top, width, height] in percent of the photo and must stay inside it',
  })

const builds = defineCollection({
  loader: glob({
    base: './src/content/builds',
    pattern: '*/index.md',
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: ({ image }) =>
    z
      .strictObject({
        name: z.string(),
        kind: z.enum(['free', 'freestyle', 'paid', 'spotted']),
        order: z.number().default(100),
        filler: z.boolean().default(false),
        room: z.enum(['pool', 'bubblegum', 'lime', 'sun']),
        prop: z.enum(['awning', 'owl', 'palm', 'brick', 'mug', 'astronaut', 'duck', 'plane']).optional(),
        scene: z.enum(['street', 'castle', 'harbour']).optional(),
        set: z.strictObject({ name: z.string(), number: z.string() }).optional(),
        designer: z.strictObject({ name: z.string(), url: z.url().optional() }).optional(),
        buy: z.strictObject({ store: z.string(), url: z.url(), mocId: z.string().optional() }).optional(),
        photo: image(),
        unframed: z.boolean().default(false),
        alt: z.string(),
        summary: z.string().max(200),
        floors: z
          .array(z.strictObject({ title: z.string(), text: z.string().optional(), crop: rect.optional(), zoom: rect.optional() }))
          .length(3),
        pieces: z.number().int().optional(),
        steps: z.number().int().optional(),
        files: z.array(z.strictObject({ file: z.string(), label: z.string() })).default([]),
        note: z.string().optional(),
        photos: z
          .array(z.strictObject({ src: image(), alt: z.string(), caption: z.string().optional(), credit: z.string().optional() }))
          .default([]),
      })
      .superRefine((build, ctx) => {
        const fail = (message: string) => ctx.addIssue({ code: 'custom', message })
        if (build.kind === 'free' && !build.files.length) fail('A free build needs at least one entry in files')
        if (build.kind !== 'free' && build.files.length) fail(`A ${build.kind} build cannot offer files`)
        if (build.kind === 'paid' && !(build.designer && build.buy)) fail('A paid build needs designer and buy')
        if (build.photo.width !== build.photo.height) fail('photo must be square: run npm run straighten first')
      }),
})

export const collections = { builds }
