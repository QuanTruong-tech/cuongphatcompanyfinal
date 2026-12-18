import { supabase } from './supabase';

const SETTINGS_ID = 1;
const BUCKET_NAME = 'website-media';

export const SETTINGS_FIELDS = [
  // Thông tin doanh nghiệp
  'company_name',
  'legal_name',
  'english_name',
  'tax_code',
  'service_area',
  'website_url',

  // Nhận diện thương hiệu
  'brand_name',
  'slogan',
  'logo_url',
  'favicon_url',

  // Thông tin liên hệ
  'phone',
  'email',
  'address',
  'working_hours',
  'facebook_url',
  'zalo_url',

  // Giới thiệu công ty
  'about_title',
  'about_content',
  'about_image_url',

  // SEO
  'seo_title',
  'seo_description',
  'og_image_url',

  // Footer
  'footer_description',
  'copyright_text',
];

// =====================================
// LẤY CÀI ĐẶT WEBSITE
// =====================================

export async function getSiteSettings() {
  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('id', SETTINGS_ID)
    .single();

  if (error) throw error;

  return data;
}

// =====================================
// KIỂM TRA URL
// =====================================

function validateUrl(value, field) {
  if (!value) return;

  let url;

  try {
    url = new URL(value);
  } catch {
    throw new Error(
      `${field}: Đường dẫn không hợp lệ.`
    );
  }

  if (url.protocol !== 'https:') {
    throw new Error(
      `${field}: Chỉ chấp nhận HTTPS.`
    );
  }

  if (url.username || url.password) {
    throw new Error(
      `${field}: URL không được chứa thông tin đăng nhập.`
    );
  }
}

// =====================================
// CẬP NHẬT CÀI ĐẶT WEBSITE
// =====================================

export async function updateSiteSettings(settings) {
  const payload = {};

  SETTINGS_FIELDS.forEach(field => {
    if (settings[field] !== undefined) {
      payload[field] =
        String(settings[field] ?? '').trim() || null;
    }
  });

  const urlFields = [
    'logo_url',
    'favicon_url',
    'facebook_url',
    'zalo_url',
    'about_image_url',
    'og_image_url',
    'website_url',
  ];

  urlFields.forEach(field => {
    validateUrl(payload[field], field);
  });

  if (
    payload.email &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)
  ) {
    throw new Error('Email không hợp lệ.');
  }

  if (payload.phone) {
    const normalizedPhone = payload.phone
      .replace(/[\s().-]/g, '');

    if (!/^\+?\d{8,15}$/.test(normalizedPhone)) {
      throw new Error('Số điện thoại không hợp lệ.');
    }
  }

  const { data, error } = await supabase
    .from('site_settings')
    .update(payload)
    .eq('id', SETTINGS_ID)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// =====================================
// UPLOAD HÌNH ẢNH CÀI ĐẶT
// =====================================

export async function uploadSettingsImage(file) {
  if (!file) {
    throw new Error('Vui lòng chọn hình ảnh.');
  }

  const allowedTypes = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };

  if (!allowedTypes[file.type]) {
    throw new Error('Chỉ hỗ trợ JPG, PNG và WebP.');
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Ảnh không được vượt quá 5MB.');
  }

  if (file.size === 0) {
    throw new Error('Tệp hình ảnh không có dữ liệu.');
  }

  const extension = allowedTypes[file.type];

  const filePath =
    `settings/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false,
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(filePath);

  return data.publicUrl;
}