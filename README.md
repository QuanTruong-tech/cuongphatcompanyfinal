# Cường Phát — Vệ sinh công nghiệp

Responsive React and Vite homepage for the industrial cleaning services company.

## Development

```sh
npm install
npm run dev
npm run build
npm run lint
```

## Current scope

The public homepage introduces the company, proposed cleaning-service categories,
illustrative equipment and service-process content, customer benefits, and contact details.
Service categories, operating procedures, and equipment marked for confirmation must be
approved by Cường Phát before being presented as established company offerings. The company
email has not been provided. Authentication and backend integrations are not implemented.

The four local cleaning photographs were supplied for this website. They illustrate the
cleaning industry and are not presented as confirmed Cường Phát project work.

## Company information

Verified public company details are defined in `src/config/public-company.js` and used by
the About section, contact section, and footer. The registered business address is stored
separately in `src/config/company.js` for configuration only; it is intentionally excluded
from the public UI, metadata, structured data, and client bundle. The service area is
displayed separately as Hà Nội, Việt Nam. No email address has been provided.

## SEO and production builds

The homepage is pre-rendered into `dist/index.html` during `npm run build`. The build emits
`CleaningService` structured data using verified public business information, without the
registered address or unprovided hours, ratings, certifications, or company achievements.
The official website origin is used by default for the canonical URL, Open Graph URLs, and
`dist/sitemap.xml`. Set `VITE_SITE_URL` only when building for a different confirmed HTTPS
origin. The sitemap contains only `/` because the current app has no other public routes.
