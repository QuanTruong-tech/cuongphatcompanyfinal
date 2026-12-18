import { supabase } from './supabase';
import DOMPurify from 'dompurify';

const ABOUT_TABLE = 'about_page';
const HIGHLIGHTS_TABLE = 'about_highlights';
const BUCKET_NAME = 'website-media';
const ABOUT_ID = 1;

// =====================================
// DANH SÁCH TRƯỜNG DỮ LIỆU
// =====================================

export const ABOUT_FIELDS = [
  'hero_title',
  'hero_description',
  'hero_image_url',

  'introduction_title',
  'introduction_content',
  'introduction_image_url',

  'history_title',
  'history_content',

  'vision_title',
  'vision_content',

  'mission_title',
  'mission_content',

  'core_values_title',
  'core_values_content',

  'cta_title',
  'cta_description',
  'cta_button_text',

  'seo_title',
  'seo_description',
  'og_image_url',
];

const HTML_FIELDS = [
  'introduction_content',
  'history_content',
  'vision_content',
  'mission_content',
  'core_values_content',
];

const URL_FIELDS = [
  'hero_image_url',
  'introduction_image_url',
  'og_image_url',
];

export const ABOUT_SECTIONS = [
  'summary',
  'advantages',
  'core_values',
  'milestones',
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
    throw new Error(
      `${field}: URL phải sử dụng HTTPS.`
    );
  }
}

// =====================================
// CHUẨN HÓA NỘI DUNG ABOUT
// =====================================

function normalizeAboutPage(values) {
  const payload = {};

  ABOUT_FIELDS.forEach(field => {
    if (values[field] === undefined) return;

    const value = String(
      values[field] ?? ''
    ).trim();

    if (HTML_FIELDS.includes(field)) {
      payload[field] = DOMPurify.sanitize(
        value,
        {
          USE_PROFILES: {
            html: true,
          },
        }
      ) || null;

      return;
    }

    if (URL_FIELDS.includes(field)) {
      validateUrl(value, field);
    }

    payload[field] = value || null;
  });

  if (
    'hero_title' in payload &&
    !payload.hero_title
  ) {
    throw new Error(
      'Vui lòng nhập tiêu đề trang giới thiệu.'
    );
  }

  return payload;
}

// =====================================
// LẤY DỮ LIỆU TRANG GIỚI THIỆU
// =====================================

export async function getAboutPage() {
  const { data, error } = await supabase
    .from(ABOUT_TABLE)
    .select('*')
    .eq('id', ABOUT_ID)
    .single();

  if (error) throw error;

  return data;
}

// =====================================
// CẬP NHẬT TRANG GIỚI THIỆU
// =====================================

export async function updateAboutPage(values) {
  const payload = normalizeAboutPage(values);

  if (Object.keys(payload).length === 0) {
    return getAboutPage();
  }

  const { data, error } = await supabase
    .from(ABOUT_TABLE)
    .update(payload)
    .eq('id', ABOUT_ID)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// =====================================
// CHUẨN HÓA ĐIỂM NỔI BẬT
// =====================================

function normalizeHighlight(values) {
  const title = String(
    values.title ?? ''
  ).trim();

  if (!title) {
    throw new Error(
      'Vui lòng nhập tiêu đề.'
    );
  }

  const section =
    values.section || 'advantages';

  if (!ABOUT_SECTIONS.includes(section)) {
    throw new Error(
      'Nhóm nội dung không hợp lệ.'
    );
  }

  const sortOrder = Number(
    values.sort_order ?? 0
  );

  if (
    !Number.isInteger(sortOrder) ||
    sortOrder < 0
  ) {
    throw new Error(
      'Thứ tự hiển thị không hợp lệ.'
    );
  }

  const imageUrl = String(
    values.image_url ?? ''
  ).trim();

  validateUrl(imageUrl, 'image_url');

  return {
    section,

    title,

    description:
      String(
        values.description ?? ''
      ).trim() || null,

    icon:
      String(
        values.icon ?? 'check-circle'
      ).trim() || 'check-circle',

    image_url: imageUrl || null,

    sort_order: sortOrder,

    is_active: values.is_active !== false,
  };
}

// =====================================
// LẤY ĐIỂM NỔI BẬT CHO ADMIN
// =====================================

export async function getAboutHighlights(
  section = null
) {
  let query = supabase
    .from(HIGHLIGHTS_TABLE)
    .select('*');

  if (section) {
    query = query.eq('section', section);
  }

  const { data, error } = await query
    .order('sort_order', {
      ascending: true,
    })
    .order('created_at', {
      ascending: true,
    });

  if (error) throw error;

  return data ?? [];
}

// =====================================
// LẤY ĐIỂM NỔI BẬT CÔNG KHAI
// =====================================

export async function getActiveAboutHighlights(
  section = null
) {
  let query = supabase
    .from(HIGHLIGHTS_TABLE)
    .select('*')
    .eq('is_active', true);

  if (section) {
    query = query.eq('section', section);
  }

  const { data, error } = await query
    .order('sort_order', {
      ascending: true,
    })
    .order('created_at', {
      ascending: true,
    });

  if (error) throw error;

  return data ?? [];
}

// =====================================
// TẠO ĐIỂM NỔI BẬT
// =====================================

export async function createAboutHighlight(values) {
  const payload = normalizeHighlight(values);

  const { data, error } = await supabase
    .from(HIGHLIGHTS_TABLE)
    .insert(payload)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// =====================================
// CẬP NHẬT ĐIỂM NỔI BẬT
// =====================================

export async function updateAboutHighlight(
  id,
  values
) {
  const payload = normalizeHighlight(values);

  const { data, error } = await supabase
    .from(HIGHLIGHTS_TABLE)
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// =====================================
// ẨN / HIỆN ĐIỂM NỔI BẬT
// =====================================

export async function toggleAboutHighlight(
  id,
  isActive
) {
  const { data, error } = await supabase
    .from(HIGHLIGHTS_TABLE)
    .update({
      is_active: Boolean(isActive),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// =====================================
// XÓA ĐIỂM NỔI BẬT
// =====================================

export async function deleteAboutHighlight(id) {
  const { data, error } = await supabase
    .from(HIGHLIGHTS_TABLE)
    .delete()
    .eq('id', id)
    .select('id')
    .single();

  if (error) throw error;

  return data;
}

// =====================================
// UPLOAD HÌNH ẢNH
// =====================================

export async function uploadAboutImage(file) {
  if (!file) {
    throw new Error(
      'Vui lòng chọn hình ảnh.'
    );
  }

  const allowedTypes = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };

  const extension = allowedTypes[file.type];

  if (!extension) {
    throw new Error(
      'Chỉ hỗ trợ JPG, PNG và WebP.'
    );
  }

  if (file.size === 0) {
    throw new Error(
      'Tệp hình ảnh không có dữ liệu.'
    );
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error(
      'Ảnh không được vượt quá 5MB.'
    );
  }

  const filePath =
    `about/${crypto.randomUUID()}.${extension}`;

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