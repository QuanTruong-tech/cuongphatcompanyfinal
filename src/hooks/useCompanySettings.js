import { useSiteSettings } from '../contexts/SiteSettingsContext';
import { publicCompany } from '../config/public-company.js';

export function useCompanySettings() {
  const { settings, loading, error } = useSiteSettings();

  const phone =
    settings?.phone || publicCompany.telephone || '';

  return {
    // Thông tin doanh nghiệp
    companyName:
      settings?.company_name || 'Cường Phát',

    legalName:
      settings?.legal_name || publicCompany.legalName || '',

    englishName:
      settings?.english_name ||
      publicCompany.englishName || '',

    taxCode:
      settings?.tax_code || publicCompany.taxCode || '',

    serviceArea:
      settings?.service_area || 'Hà Nội, Việt Nam',

    websiteUrl:
      settings?.website_url ||
      'https://vesinhcuongphat.com',

    // Nhận diện thương hiệu
    brandName:
      settings?.brand_name || 'CƯỜNG PHÁT',

    slogan:
      settings?.slogan ||
      'VỆ SINH CÔNG NGHIỆP · DỊCH VỤ CHUYÊN NGHIỆP',

    logoUrl:
      settings?.logo_url || '',

    faviconUrl:
      settings?.favicon_url || '',

    // Liên hệ
    phone,

    phoneHref:
      `tel:${phone.replace(/[^\d+]/g, '')}`,

    email:
      settings?.email || '',

    address:
      settings?.address || '',

    workingHours:
      settings?.working_hours || '',

    facebookUrl:
      settings?.facebook_url || '',

    zaloUrl:
      settings?.zalo_url || '',

    // Giới thiệu
    aboutTitle:
      settings?.about_title || 'Giới thiệu Cường Phát',

    aboutContent:
      settings?.about_content || '',

    aboutImageUrl:
      settings?.about_image_url || '',

    // SEO
    seoTitle:
      settings?.seo_title ||
      'Cường Phát | Vệ sinh công nghiệp',

    seoDescription:
      settings?.seo_description || '',

    ogImageUrl:
      settings?.og_image_url || '',

    // Footer
    footerDescription:
      settings?.footer_description || '',

    copyrightText:
      settings?.copyright_text ||
      `© ${new Date().getFullYear()} Cường Phát`,

    loading,
    error,
  };
}