import { supabase } from './supabase';

// ======================================
// LẤY DANH SÁCH CHÍNH SÁCH CHO ADMIN
// ======================================

export async function getPolicies() {
  const { data, error } = await supabase
    .from('site_policies')
    .select('*')
    .order('path', {
      ascending: true,
    });

  if (error) throw error;

  return data ?? [];
}

// ======================================
// CẬP NHẬT CHÍNH SÁCH
// ======================================

export async function updatePolicy(path, values) {
  const title = values.title.trim();
  const content = values.content.trim();

  if (!title || !content) {
    throw new Error(
      'Vui lòng nhập tiêu đề và nội dung.'
    );
  }

  // Không cho công khai khi còn ghi chú chờ xác nhận

  if (
    values.is_active &&
    /\[[^\]]+\]/.test(content)
  ) {
    throw new Error(
      'Vui lòng hoàn thiện các nội dung trong dấu ngoặc vuông trước khi công khai.'
    );
  }

  const { data, error } = await supabase
    .from('site_policies')
    .update({
      title,
      content,
      is_active: Boolean(values.is_active),
      updated_at: new Date().toISOString(),
    })
    .eq('path', path)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// ======================================
// PUBLIC: LẤY CHÍNH SÁCH CÔNG KHAI
// ======================================

export async function getPublishedPolicy(path) {
  const { data, error } = await supabase
    .from('site_policies')
    .select(`
      path,
      title,
      content,
      updated_at
    `)
    .eq('path', path)
    .eq('is_active', true)
    .maybeSingle();

  if (error) throw error;

  return data;
}