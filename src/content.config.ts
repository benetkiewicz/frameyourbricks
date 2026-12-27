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
        kind: z.enum(['free', 'freestyle', 'credited']),
        price: z.enum(['free', 'paid']).optional(),
        order: z.number().default(100),
        filler: z.boolean().default(false),
        room: z.enum(['pool', 'bubblegum', 'lime', 'sun']),
        prop: z.enum(['awning', 'owl', 'palm', 'brick', 'astronaut', 'steam', 'snowflake']).optional(),
        scene: z.enum(['street', 'castle', 'harbour']).optional(),
        set: z.strictObject({ name: z.string(), number: z.string(), plus: z.string().optional() }).optional(),
        designer: z.strictObject({ name: z.string(), url: z.url().optional() }).optional(),
        plans: z.strictObject({ store: z.string(), url: z.url(), mocId: z.string().optional() }).optional(),
        inspiredBy: z.strictObject({ name: z.string(), designer: z.string(), store: z.string(), url: z.url(), mocId: z.string().optional() }).optional(),
        photo: image(),
        unframed: z.boolean().default(false),
        alt: z.string(),
        summary: z.string().max(200),
        intro: z.string().max(140).optional(),
        search: z.strictObject({ title: z.string().max(60), description: z.string().max(165) }).optional(),
        floors: z
          .array(z.strictObject({ title: z.string(), text: z.string().optional(), crop: rect.optional() }))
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
        if (build.kind === 'credited' && !(build.designer && build.plans)) fail('A credited build needs designer and plans')
        if (build.kind !== 'credited' && build.price) fail(`Only a credited build has a price, not a ${build.kind} one`)
        if (build.kind === 'credited' && build.inspiredBy) fail('inspiredBy is for your own designs: a credited build names its designer')
        if (build.photo.width !== build.photo.height) fail('photo must be square: run npm run straighten first')
      }),
})

export const collections = { builds }
