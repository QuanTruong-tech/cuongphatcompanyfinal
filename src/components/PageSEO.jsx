
import { useEffect } from 'react';

const DEFAULT_BRAND = 'Cường Phát';

const DEFAULT_DESCRIPTION =
  'Cường Phát cung cấp các giải pháp vệ sinh công nghiệp chuyên nghiệp tại Hà Nội.';

export const SITE_URL = (
  import.meta.env.VITE_SITE_URL ||
  (
    typeof window !== 'undefined'
      ? window.location.origin
      : ''
  )
).replace(/\/+$/, '');

// =====================================
// CHUẨN HÓA URL
// =====================================

export function resolveSEOUrl(value) {
  if (!value) return '';

  try {
    const url = new URL(value, SITE_URL);

    if (!['http:', 'https:'].includes(url.protocol)) {
      return '';
    }

    if (url.username || url.password) {
      return '';
    }

    return url.href;

  } catch {
    return '';
  }
}

// =====================================
// PAGE SEO
// =====================================

export default function PageSEO({
  title,
  description,
  path = '/',
  image,
  type = 'website',
  schema,
  noindex = false,
  siteName = DEFAULT_BRAND,
}) {

  const pageTitle =
    String(title || '').trim() || siteName;

  const pageDescription =
    String(description || '').trim() ||
    DEFAULT_DESCRIPTION;

  const canonical =
    resolveSEOUrl(path) || SITE_URL;

  const imageUrl = resolveSEOUrl(image);

  const schemaJSON = schema
    ? JSON.stringify(schema)
    : '';

  useEffect(() => {

    const previousTitle = document.title;
    const cleanup = [];

    document.title = pageTitle;

    // =====================================
    // META TAG
    // =====================================

    function setMeta(attribute, name, content) {

      let element = document.head.querySelector(
        `meta[${attribute}="${name}"]`
      );

      const existed = Boolean(element);

      const previous =
        element?.getAttribute('content');

      // Xóa metadata không còn phù hợp

      if (!content) {

        if (element) {

          const parent = element.parentNode;
          const nextSibling = element.nextSibling;

          element.remove();

          cleanup.push(() => {
            if (nextSibling?.parentNode === parent) {
              parent.insertBefore(element, nextSibling);
            } else {
              parent.appendChild(element);
            }
          });
        }

        return;
      }

      if (!element) {

        element = document.createElement('meta');

        element.setAttribute(attribute, name);

        document.head.appendChild(element);
      }

      element.setAttribute('content', content);

      cleanup.push(() => {

        if (!existed) {

          element.remove();

        } else if (previous == null) {

          element.removeAttribute('content');

        } else {

          element.setAttribute(
            'content',
            previous
          );
        }
      });
    }

    // =====================================
    // BASIC SEO
    // =====================================

    setMeta(
      'name',
      'description',
      pageDescription
    );

    setMeta(
      'name',
      'robots',
      noindex
        ? 'noindex, follow'
        : 'index, follow'
    );

    // =====================================
    // OPEN GRAPH
    // =====================================

    setMeta('property', 'og:title', pageTitle);

    setMeta(
      'property',
      'og:description',
      pageDescription
    );

    setMeta('property', 'og:type', type);

    setMeta('property', 'og:url', canonical);

    setMeta('property', 'og:site_name', siteName);

    setMeta('property', 'og:locale', 'vi_VN');

    setMeta('property', 'og:image', imageUrl);

    setMeta(
      'property',
      'og:image:alt',
      imageUrl ? pageTitle : ''
    );

    // =====================================
    // TWITTER CARD
    // =====================================

    setMeta(
      'name',
      'twitter:card',
      imageUrl
        ? 'summary_large_image'
        : 'summary'
    );

    setMeta('name', 'twitter:title', pageTitle);

    setMeta(
      'name',
      'twitter:description',
      pageDescription
    );

    setMeta('name', 'twitter:image', imageUrl);

    // =====================================
    // CANONICAL URL
    // =====================================

    let canonicalLink =
      document.head.querySelector(
        'link[rel="canonical"]'
      );

    const canonicalExisted =
      Boolean(canonicalLink);

    const previousCanonical =
      canonicalLink?.getAttribute('href');

    if (!canonicalLink) {

      canonicalLink =
        document.createElement('link');

      canonicalLink.setAttribute(
        'rel',
        'canonical'
      );

      document.head.appendChild(canonicalLink);
    }

    canonicalLink.setAttribute(
      'href',
      canonical
    );

    cleanup.push(() => {

      if (!canonicalExisted) {

        canonicalLink.remove();

      } else if (previousCanonical == null) {

        canonicalLink.removeAttribute('href');

      } else {

        canonicalLink.setAttribute(
          'href',
          previousCanonical
        );
      }
    });

    // =====================================
    // JSON-LD SCHEMA
    // =====================================

    if (schemaJSON) {

      const script =
        document.createElement('script');

      script.type = 'application/ld+json';

      script.setAttribute(
        'data-cp-page-seo',
        'true'
      );

      script.textContent = schemaJSON;

      document.head.appendChild(script);

      cleanup.push(() => script.remove());
    }

    // =====================================
    // CLEANUP
    // =====================================

    return () => {

      document.title = previousTitle;

      cleanup.reverse().forEach(fn => fn());
    };

  }, [
    pageTitle,
    pageDescription,
    canonical,
    imageUrl,
    type,
    schemaJSON,
    noindex,
    siteName,
  ]);

  return null;
}
