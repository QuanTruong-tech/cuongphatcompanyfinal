import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import React from 'react'
import { renderToString } from 'react-dom/server'
import react from '@vitejs/plugin-react'
import { createServer, loadEnv } from 'vite'
import { company } from '../src/config/company.js'

const projectRoot = fileURLToPath(new URL('../', import.meta.url))
const outputDirectory = resolve(projectRoot, 'dist')
const env = loadEnv('production', projectRoot, 'VITE_')
const siteOrigin = normalizeSiteOrigin(env.VITE_SITE_URL || company.website)
const manifestPath = resolve(outputDirectory, '.vite', 'manifest.json')
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))

const imageNames = [
  'cleaning-hero.jpg',
  'cleaning-hero-600.jpg',
  'cleaning-office.jpg',
  'cleaning-office-600.jpg',
  'cleaning-glass.jpg',
  'cleaning-glass-600.jpg',
  'cleaning-factory.jpg',
  'cleaning-factory-600.jpg',
]

function normalizeSiteOrigin(value) {
  const url = new URL(value)
  const isLocalHost = url.hostname === 'localhost' || url.hostname === '127.0.0.1'

  if (
    (url.protocol !== 'https:' && !(isLocalHost && url.protocol === 'http:')) ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      'VITE_SITE_URL must be an HTTPS origin without a path, query, or fragment.',
    )
  }

  return url.origin
}

function getBuiltAssetPath(imageName) {
  const asset = manifest[`src/assets/${imageName}`]

  if (!asset?.file) {
    throw new Error(`The build manifest is missing src/assets/${imageName}.`)
  }

  return `/${asset.file}`
}

const vite = await createServer({
  configFile: false,
  root: projectRoot,
  plugins: [react()],
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
})

let homepageMarkup

try {
  const { default: HomePage } = await vite.ssrLoadModule('/src/pages/HomePage.jsx')
  homepageMarkup = renderToString(React.createElement(HomePage))
} finally {
  await vite.close()
}

for (const imageName of imageNames) {
  homepageMarkup = homepageMarkup.replaceAll(
    `/src/assets/${imageName}`,
    getBuiltAssetPath(imageName),
  )
}

if (homepageMarkup.includes('/src/assets/cleaning-')) {
  throw new Error('The pre-rendered homepage contains an unresolved image URL.')
}

const homepageUrl = `${siteOrigin}/`
const heroImageUrl = `${siteOrigin}${getBuiltAssetPath('cleaning-hero.jpg')}`
const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: company.legalName,
  legalName: company.legalName,
  alternateName: [company.englishName, company.shortName],
  taxID: company.taxId,
  telephone: company.telephone,
  foundingDate: company.establishmentDate,
  description: `${company.primaryActivity} Khu vực phục vụ: ${company.serviceArea.city}, ${company.serviceArea.country}.`,
  url: homepageUrl,
  image: heroImageUrl,
  areaServed: {
    '@type': 'City',
    name: company.serviceArea.city,
    containedInPlace: {
      '@type': 'Country',
      name: company.serviceArea.country,
    },
  },
}
const structuredDataTag = `<script type="application/ld+json">${JSON.stringify(structuredData).replaceAll('<', '\\u003c')}</script>`
const seoMarkup = [
  `<link rel="canonical" href="${homepageUrl}" />`,
  `<meta property="og:url" content="${homepageUrl}" />`,
  `<meta property="og:image" content="${heroImageUrl}" />`,
  '<meta property="og:image:alt" content="Nhân viên làm sạch văn phòng bằng máy chà sàn công nghiệp" />',
  `<meta name="twitter:image" content="${heroImageUrl}" />`,
  structuredDataTag,
]
  .filter(Boolean)
  .join('\n    ')

const htmlPath = resolve(outputDirectory, 'index.html')
const rootPlaceholder = '<div id="root"></div>'
const seoPlaceholder = '    <!-- SEO_METADATA -->'
let html = await readFile(htmlPath, 'utf8')

if (!html.includes(rootPlaceholder) || !html.includes(seoPlaceholder)) {
  throw new Error('The built HTML is missing the expected prerender insertion points.')
}

html = html
  .replace(rootPlaceholder, `<div id="root">${homepageMarkup}</div>`)
  .replace(seoPlaceholder, `    ${seoMarkup}`)

await writeFile(htmlPath, html)

const robotsPath = resolve(outputDirectory, 'robots.txt')
const sitemapPath = resolve(outputDirectory, 'sitemap.xml')
let robots = await readFile(resolve(projectRoot, 'public', 'robots.txt'), 'utf8')

robots = `${robots.trimEnd()}\nSitemap: ${siteOrigin}/sitemap.xml\n`
await writeFile(
  sitemapPath,
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${homepageUrl}</loc></url>\n</urlset>\n`,
)

await writeFile(robotsPath, robots)
