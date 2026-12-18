import { supabase } from './supabase';
import DOMPurify from 'dompurify';

import {
  createServiceSlug,
} from './serviceCategories';

const TABLE_NAME = 'services';
const BUCKET_NAME = 'website-media';

const SERVICE_SELECT = `
  *,
  category:service_categories(
    id,
    name,
    slug,
    is_active
  )
`;

export const SERVICE_FIELDS = [
  'category_id',
  'title',
  'slug',
  'excerpt',
  'content',
  'thumbnail_url',
  'banner_url',
  'status',
  'is_featured',
  'sort_order',
  'seo_title',
  'seo_description',
  'og_image_url',
];

// =====================================
// KIỂM TRA URL
// =====================================

function validateUrl(value, field) {
  if (!value) return;

  let url;

  try {
    url = new URL(value);
  } catch {
    throw new Error(`${field}: URL không hợp lệ.`);
  }

  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password
  ) {
    throw new Error(`${field}: URL phải sử dụng HTTPS.`);
  }
}

// =====================================
// CHUẨN HÓA DỮ LIỆU
// =====================================

function normalizeService(service) {
  const title = String(service.title ?? '').trim();

  if (!title) {
    throw new Error('Vui lòng nhập tên dịch vụ.');
  }

  const slug = createServiceSlug(service.slug || title);

  if (!slug) {
    throw new Error('Slug không hợp lệ.');
  }

  const status = service.status || 'draft';

  if (!['draft', 'published'].includes(status)) {
    throw new Error('Trạng thái không hợp lệ.');
  }

  const sortOrder = Number(service.sort_order ?? 0);

  if (!Number.isInteger(sortOrder) || sortOrder < 0) {
    throw new Error('Thứ tự hiển thị không hợp lệ.');
  }

  const payload = {
    category_id: service.category_id || null,

    title,
    slug,

    excerpt:
      String(service.excerpt ?? '').trim() || null,

    content: DOMPurify.sanitize(
      String(service.content ?? ''),
      { USE_PROFILES: { html: true } }
    ),

    thumbnail_url:
      String(service.thumbnail_url ?? '').trim() || null,

    banner_url:
      String(service.banner_url ?? '').trim() || null,

    status,

    is_featured: Boolean(service.is_featured),

    sort_order: sortOrder,

    seo_title:
      String(service.seo_title ?? '').trim() || null,

    seo_description:
      String(service.seo_description ?? '').trim() || null,

    og_image_url:
      String(service.og_image_url ?? '').trim() || null,
  };

  [
    'thumbnail_url',
    'banner_url',
    'og_image_url',
  ].forEach(field => {
    validateUrl(payload[field], field);
  });

  return payload;
}

// =====================================
// XỬ LÝ LỖI
// =====================================

function handleServiceError(error) {
  if (error.code === '23505') {
    throw new Error('Slug dịch vụ đã tồn tại.');
  }

  if (error.code === '23503') {
    throw new Error('Danh mục dịch vụ không tồn tại.');
  }

  throw error;
}

// =====================================
// LẤY TOÀN BỘ DỊCH VỤ CHO ADMIN
// =====================================

export async function getServices() {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select(SERVICE_SELECT)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) throw error;

  return data ?? [];
}

// =====================================
// LẤY DỊCH VỤ THEO ID
// =====================================

export async function getServiceById(id) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select(SERVICE_SELECT)
    .eq('id', id)
    .single();

  if (error) throw error;

  return data;
}

// =====================================
// LẤY DỊCH VỤ CÔNG KHAI
// =====================================

export async function getPublishedServices(categoryId = null) {
  let query = supabase
    .from(TABLE_NAME)
    .select(SERVICE_SELECT)
    .eq('status', 'published');

  if (categoryId) {
    query = query.eq('category_id', categoryId);
  }

  const { data, error } = await query
    .order('sort_order', { ascending: true })
    .order('published_at', {
      ascending: false,
      nullsFirst: false,
    });

  if (error) throw error;

  return data ?? [];
}

// =====================================
// LẤY DỊCH VỤ THEO SLUG
// =====================================

export async function getServiceBySlug(slug) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select(SERVICE_SELECT)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  if (error) throw error;

  return data;
}

// =====================================
// LẤY DỊCH VỤ NỔI BẬT
// =====================================

export async function getFeaturedServices(limit = 6) {
  const safeLimit = Math.min(
    100,
    Math.max(1, Math.trunc(Number(limit) || 6))
  );

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select(SERVICE_SELECT)
    .eq('status', 'published')
    .eq('is_featured', true)
    .order('sort_order', { ascending: true })
    .order('published_at', {
      ascending: false,
      nullsFirst: false,
    })
    .limit(safeLimit);

  if (error) throw error;

  return data ?? [];
}

// =====================================
// TẠO DỊCH VỤ
// =====================================

export async function createService(service) {
  const payload = normalizeService(service);

  payload.published_at =
    payload.status === 'published'
      ? new Date().toISOString()
      : null;

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert(payload)
    .select(SERVICE_SELECT)
    .single();

  if (error) handleServiceError(error);

  return data;
}

// =====================================
// CẬP NHẬT DỊCH VỤ
// =====================================

export async function updateService(id, service) {
  const payload = normalizeService(service);

  const current = await getServiceById(id);

  if (payload.status === 'published') {
    payload.published_at =
      current.published_at || new Date().toISOString();
  } else {
    payload.published_at = null;
  }

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update(payload)
    .eq('id', id)
    .select(SERVICE_SELECT)
    .single();

  if (error) handleServiceError(error);

  return data;
}

// =====================================
// XÓA DỊCH VỤ
// =====================================

export async function deleteService(id) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('id', id)
    .select('id')
    .single();

  if (error) throw error;

  return data;
}

// =====================================
// THAY ĐỔI DỊCH VỤ NỔI BẬT
// =====================================

export async function toggleFeaturedService(id, isFeatured) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update({
      is_featured: Boolean(isFeatured),
    })
    .eq('id', id)
    .select(SERVICE_SELECT)
    .single();

  if (error) throw error;

  return data;
}

// =====================================
// THAY ĐỔI TRẠNG THÁI XUẤT BẢN
// =====================================

export async function updateServiceStatus(id, status) {
  if (!['draft', 'published'].includes(status)) {
    throw new Error('Trạng thái không hợp lệ.');
  }

  const current = await getServiceById(id);

  const publishedAt =
    status === 'published'
      ? current.published_at || new Date().toISOString()
      : null;

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update({
      status,
      published_at: publishedAt,
    })
    .eq('id', id)
    .select(SERVICE_SELECT)
    .single();

  if (error) throw error;

  return data;
}

// =====================================
// THAY ĐỔI THỨ TỰ HIỂN THỊ
// =====================================

export async function updateServiceOrder(id, sortOrder) {
  const order = Number(sortOrder);

  if (!Number.isInteger(order) || order < 0) {
    throw new Error('Thứ tự hiển thị không hợp lệ.');
  }

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update({
      sort_order: order,
    })
    .eq('id', id)
    .select(SERVICE_SELECT)
    .single();

  if (error) throw error;

  return data;
}

// =====================================
// UPLOAD HÌNH ẢNH DỊCH VỤ
// =====================================

export async function uploadServiceImage(file) {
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

  if (file.size === 0) {
    throw new Error('Tệp hình ảnh không có dữ liệu.');
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Ảnh không được vượt quá 5MB.');
  }

  const extension = allowedTypes[file.type];

  const filePath =
    `services/${crypto.randomUUID()}.${extension}`;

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