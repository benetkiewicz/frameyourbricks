import type { APIRoute } from 'astro'
import { allBuilds, buildUrl, SITE } from '../lib/builds'
import { ABOUT_URL } from '../lib/author'
import { GUIDE_URL } from '../lib/frame'

export const GET: APIRoute = async () => {
  const builds = await allBuilds()
  const paths = ['/', GUIDE_URL, '/builds/', ...new Set(builds.map(b => `/builds/kind/${b.data.kind}/`)), ...builds.map(buildUrl), ABOUT_URL]
  const urls = paths.map(path => `<url><loc>${SITE}${path}</loc></url>`).join('\n')
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'content-type': 'application/xml' },
  })
}
