import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://frameyourbricks.com',
  trailingSlash: 'always',
  image: { service: { entrypoint: './src/lib/image-service.ts' } },
})
