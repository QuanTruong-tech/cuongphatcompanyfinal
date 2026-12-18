import { supabase } from './supabase';

const TABLE_NAME = 'service_categories';

// Tạo slug tiếng Việt
export function createServiceSlug(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Chuẩn hóa dữ liệu danh mục
function normalizeCategory(category) {
  const name = String(category.name ?? '').trim();

  if (!name) {
    throw new Error('Vui lòng nhập tên danh mục.');
  }

  const slug = createServiceSlug(category.slug || name);

  if (!slug) {
    throw new Error('Slug không hợp lệ.');
  }

  const sortOrder = Number(category.sort_order ?? 0);

  if (!Number.isInteger(sortOrder) || sortOrder < 0) {
    throw new Error('Thứ tự hiển thị không hợp lệ.');
  }

  const imageUrl = String(
    category.image_url ?? ''
  ).trim();

  if (imageUrl) {
    let url;

    try {
      url = new URL(imageUrl);
    } catch {
      throw new Error('URL hình ảnh không hợp lệ.');
    }

    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password
    ) {
      throw new Error('URL hình ảnh phải sử dụng HTTPS.');
    }
  }

  return {
    name,
    slug,
    description:
      String(category.description ?? '').trim() || null,

    image_url: imageUrl || null,

    sort_order: sortOrder,

    is_active: category.is_active !== false,
  };
}

// Lấy toàn bộ danh mục cho Admin
export async function getServiceCategories() {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  if (error) throw error;

  return data ?? [];
}

// Lấy danh mục đang hoạt động cho website
export async function getActiveServiceCategories() {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  if (error) throw error;

  return data ?? [];
}

// Lấy một danh mục theo ID
export async function getServiceCategoryById(id) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;

  return data;
}

// Tạo danh mục
export async function createServiceCategory(category) {
  const payload = normalizeCategory(category);

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert(payload)
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('Slug danh mục đã tồn tại.');
    }

    throw error;
  }

  return data;
}

// Cập nhật danh mục
export async function updateServiceCategory(id, category) {
  const payload = normalizeCategory(category);

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('Slug danh mục đã tồn tại.');
    }

    throw error;
  }

  return data;
}

// Thay đổi trạng thái danh mục
export async function toggleServiceCategory(id, isActive) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .update({
      is_active: Boolean(isActive),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Xóa danh mục
export async function deleteServiceCategory(id) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('id', id)
    .select('id')
    .single();

  if (error) throw error;

  return data;
}