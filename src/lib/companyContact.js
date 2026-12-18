import { publicCompany } from '../config/public-company.js';

// ======================================
// VALIDATE URL
// ======================================

function safeUrl(value) {
  try {
    const url = new URL(value);

    return url.protocol === 'https:'
      ? url.href
      : '';
  } catch {
    return '';
  }
}

function textValue(value, fallback = '') {
  return String(value ?? '').trim() || fallback;
}

// ======================================
// COMPANY CONTACT SETTINGS
// ======================================

export function getCompanyContact(settings) {
  const data = settings || {};

  // Hotline

  const hotline = [
    data.phone,
    publicCompany.telephone,
  ].find(value =>
    /^\+?\d{7,15}$/.test(
      String(value || '').replace(/[^\d+]/g, '')
    )
  ) || '';

  const phone = String(hotline)
    .replace(/[^\d+]/g, '');

  // Email

  const emailValue = textValue(data.email);

  const email =
    /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/
      .test(emailValue)
      ? emailValue
      : '';

  // Website

  const websiteUrl =
    safeUrl(data.website_url) ||
    safeUrl(publicCompany.website);

  // Trả về thông tin đã đồng bộ

  return {

    // ==============================
    // THƯƠNG HIỆU
    // ==============================

    brandName: textValue(
      data.brand_name,
      'Cường Phát'
    ),

    slogan: textValue(
      data.slogan,
      'VỆ SINH CÔNG NGHIỆP · DỊCH VỤ CHUYÊN NGHIỆP'
    ),

    logoUrl: data.logo_url || '',

    // ==============================
    // THÔNG TIN DOANH NGHIỆP
    // ==============================

    companyName: textValue(
      data.company_name,
      publicCompany.legalName
    ),

    legalName: textValue(
      data.legal_name,
      publicCompany.legalName
    ),

    englishName: textValue(
      data.english_name,
      publicCompany.englishName
    ),

    taxCode: textValue(
      data.tax_code,
      publicCompany.taxId
    ),

    address: textValue(data.address),

    workingHours: textValue(data.working_hours),

    serviceArea: textValue(
      data.service_area,
      `${publicCompany.serviceArea.city}, ${publicCompany.serviceArea.country}`
    ),

    websiteUrl,

    websiteDisplay: websiteUrl
      ? new URL(websiteUrl).host
      : '',

    // ==============================
    // THÔNG TIN LIÊN HỆ
    // ==============================

    hotline,

    hotlineHref: phone
      ? `tel:${phone}`
      : '',

    email,

    emailHref: email
      ? `mailto:${email}`
      : '',

    zaloUrl: safeUrl(data.zalo_url),

    facebookUrl: safeUrl(data.facebook_url),

    // ==============================
    // FOOTER
    // ==============================

    footerDescription:
      textValue(data.footer_description),

    copyrightText: textValue(
      data.copyright_text,
      `© ${new Date().getFullYear()} ${publicCompany.shortName}. All rights reserved.`
    ),
  };
}

// ======================================
// POLICY ROUTES
// ======================================

export const policyLinks = [
  {
    label: 'Chính sách bảo mật',
    href: '/chinh-sach-bao-mat',
  },
  {
    label: 'Chính sách thanh toán',
    href: '/chinh-sach-thanh-toan',
  },
  {
    label: 'Điều khoản sử dụng',
    href: '/dieu-khoan-su-dung',
  },
  {
    label: 'Chính sách cung cấp dịch vụ',
    href: '/chinh-sach-dich-vu',
  },
  {
    label: 'Chính sách tiếp nhận khiếu nại',
    href: '/chinh-sach-khieu-nai',
  },
];