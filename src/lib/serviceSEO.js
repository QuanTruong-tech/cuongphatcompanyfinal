
import {
  SITE_URL,
  resolveSEOUrl,
} from '../components/PageSEO';

const DEFAULT_BRAND = 'Cường Phát';

const DEFAULT_DESCRIPTION =
  'Giải pháp vệ sinh công nghiệp chuyên nghiệp dành cho doanh nghiệp, văn phòng, nhà xưởng và công trình.';

// =====================================
// LẤY TÊN THƯƠNG HIỆU
// =====================================

function getBrandName(settings) {

  return (
    settings?.brand_name ||
    settings?.company_name ||
    DEFAULT_BRAND
  );
}

// =====================================
// CHUẨN HÓA TEXT
// =====================================

function cleanText(value) {

  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

// =====================================
// BREADCRUMB SCHEMA
// =====================================

export function createBreadcrumbSchema(items) {

  return {
    '@context': 'https://schema.org',

    '@type': 'BreadcrumbList',

    itemListElement: items.map(
      (item, index) => ({
        '@type': 'ListItem',

        position: index + 1,

        name: item.name,

        item: resolveSEOUrl(item.path),
      })
    ),
  };
}

// =====================================
// SEO TRANG DANH SÁCH DỊCH VỤ
// =====================================

export function createServicesPageSEO(
  settings = null
) {

  const brand = getBrandName(settings);

  const path = '/dich-vu';

  const title =
    `Dịch vụ vệ sinh công nghiệp | ${brand}`;

  const description =
    `Khám phá các dịch vụ vệ sinh công nghiệp của ${brand}, dành cho văn phòng, doanh nghiệp, nhà xưởng và công trình.`;

  const image =
    settings?.og_image_url ||
    settings?.logo_url ||
    '';

  const breadcrumb = createBreadcrumbSchema([
    {
      name: 'Trang chủ',
      path: '/',
    },
    {
      name: 'Dịch vụ',
      path,
    },
  ]);

  return {

    title,

    description,

    path,

    image,

    type: 'website',

    siteName: brand,

    schema: [
      {
        '@context': 'https://schema.org',

        '@type': 'CollectionPage',

        name: title,

        description,

        url: resolveSEOUrl(path),

        inLanguage: 'vi-VN',
      },

      breadcrumb,
    ],
  };
}

// =====================================
// SEO TRANG CHI TIẾT DỊCH VỤ
// =====================================

export function createServiceDetailSEO(
  service,
  settings = null
) {

  if (!service) return null;

  const brand = getBrandName(settings);

  const serviceTitle = cleanText(service.title);

  const path =
    `/dich-vu/${encodeURIComponent(service.slug)}`;

  const canonical = resolveSEOUrl(path);

  const title =
    cleanText(service.seo_title) ||
    `${serviceTitle} | ${brand}`;

  const description =
    cleanText(service.seo_description) ||
    cleanText(service.excerpt) ||
    DEFAULT_DESCRIPTION;

  const image =
    service.og_image_url ||
    service.thumbnail_url ||
    service.banner_url ||
    settings?.og_image_url ||
    settings?.logo_url ||
    '';

  // =====================================
  // SERVICE PROVIDER
  // =====================================

  const provider = {

    '@type': 'Organization',

    '@id': `${SITE_URL}/#organization`,

    name:
      settings?.company_name ||
      brand,

    url: SITE_URL,
  };

  if (settings?.phone) {

    provider.telephone = settings.phone;
  }

  if (settings?.email) {

    provider.email = settings.email;
  }

  if (settings?.logo_url) {

    provider.logo = resolveSEOUrl(
      settings.logo_url
    );
  }

  if (settings?.address) {

    provider.address = {
      '@type': 'PostalAddress',

      streetAddress: settings.address,

      addressCountry: 'VN',
    };
  }

  // =====================================
  // SERVICE SCHEMA
  // =====================================

  const serviceSchema = {

    '@context': 'https://schema.org',

    '@type': 'Service',

    '@id': `${canonical}#service`,

    name: serviceTitle,

    description,

    url: canonical,

    provider,

    serviceType:
      service.category?.name ||
      'Vệ sinh công nghiệp',
  };

  if (resolveSEOUrl(image)) {

    serviceSchema.image = resolveSEOUrl(image);
  }

  // =====================================
  // BREADCRUMB
  // =====================================

  const breadcrumb = createBreadcrumbSchema([
    {
      name: 'Trang chủ',
      path: '/',
    },
    {
      name: 'Dịch vụ',
      path: '/dich-vu',
    },
    {
      name: serviceTitle,
      path,
    },
  ]);

  return {

    title,

    description,

    path,

    image,

    type: 'website',

    siteName: brand,

    noindex: service.status !== 'published',

    schema: [
      serviceSchema,
      breadcrumb,
    ],
  };
}
