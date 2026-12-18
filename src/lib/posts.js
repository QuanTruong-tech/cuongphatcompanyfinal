
import { supabase } from './supabase';

// =====================================
// 1. TẠO SLUG TIẾNG VIỆT
// =====================================

export function createSlug(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-');
}

// =====================================
// 2. LẤY TOÀN BỘ BÀI VIẾT CHO ADMIN
// =====================================

export async function getPosts() {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .order('created_at', {
      ascending: false
    });

  if (error) throw error;

  return data ?? [];
}

// =====================================
// 3. LẤY BÀI VIẾT THEO ID
// =====================================

export async function getPostById(id) {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;

  return data;
}

// =====================================
// 4. THÊM BÀI VIẾT
// =====================================

export async function createPost(post) {
  const payload = {
    ...post,
    slug: createSlug(post.slug || post.title),
    status: post.status || 'draft',
    published_at:
      post.status === 'published'
        ? new Date().toISOString()
        : null
  };

  if (!payload.slug) {
    throw new Error(
      'Đường dẫn bài viết không hợp lệ.'
    );
  }

  const { data, error } = await supabase
    .from('posts')
    .insert(payload)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// =====================================
// 5. CẬP NHẬT BÀI VIẾT
// =====================================

export async function updatePost(id, post) {
  const currentPost = await getPostById(id);
  const payload = { ...post };

  if (payload.slug !== undefined) {
    payload.slug = createSlug(payload.slug);

    if (!payload.slug) {
      throw new Error(
        'Đường dẫn không hợp lệ.'
      );
    }
  }

  if (
    payload.status === 'published' &&
    !currentPost.published_at
  ) {
    payload.published_at =
      new Date().toISOString();
  }

  const { data, error } = await supabase
    .from('posts')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// =====================================
// 6. XÓA BÀI VIẾT
// =====================================

export async function deletePost(id) {
  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', id)
    .select('id')
    .single();

  if (error) throw error;
}

// =====================================
// 7. ĐÁNH DẤU BÀI VIẾT NỔI BẬT
// =====================================

export async function toggleFeatured(
  id,
  featured
) {
  return updatePost(id, {
    is_featured: featured
  });
}

// =====================================
// 8. XUẤT BẢN BÀI VIẾT
// =====================================

export async function publishPost(id) {
  return updatePost(id, {
    status: 'published'
  });
}

// =====================================
// 9. CHUYỂN VỀ BẢN NHÁP
// =====================================

export async function unpublishPost(id) {
  return updatePost(id, {
    status: 'draft'
  });
}

// =====================================
// PUBLIC WEBSITE - POSTS API
// =====================================

// Các cột cần thiết cho website khách hàng.
// Không tải nội dung HTML khi chỉ xem danh sách.

const PUBLIC_POST_FIELDS = `
  id,
  title,
  slug,
  excerpt,
  thumbnail_url,
  image_alt,
  category,
  author,
  status,
  is_featured,
  sort_order,
  published_at,
  created_at,
  updated_at,
  meta_title,
  meta_description
`;

// =====================================
// 10. LẤY DANH SÁCH BÀI ĐÃ XUẤT BẢN
// =====================================

export async function getPublishedPosts() {
  const { data, error } = await supabase
    .from('posts')
    .select(PUBLIC_POST_FIELDS)
    .eq('status', 'published')
    .order('published_at', {
      ascending: false,
      nullsFirst: false
    })
    .order('created_at', {
      ascending: false
    });

  if (error) throw error;

  return data ?? [];
}

// =====================================
// 11. LẤY BÀI VIẾT NỔI BẬT TRANG CHỦ
// =====================================

export async function getFeaturedPosts(
  limit = 4
) {
  const { data, error } = await supabase
    .from('posts')
    .select(PUBLIC_POST_FIELDS)
    .eq('status', 'published')
    .eq('is_featured', true)
    .order('sort_order', {
      ascending: true
    })
    .order('published_at', {
      ascending: false,
      nullsFirst: false
    })
    .order('id', {
      ascending: true
    })
    .limit(limit);

  if (error) throw error;

  return data ?? [];
}

// =====================================
// 12. LẤY CHI TIẾT BÀI VIẾT THEO SLUG
// =====================================

export async function getPostBySlug(slug) {
  const { data, error } = await supabase
    .from('posts')
    .select(`${PUBLIC_POST_FIELDS}, content`)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  if (error) throw error;

  return data;
}
