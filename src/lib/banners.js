
import { supabase } from './supabase';

// Lấy danh sách banner
export async function getBanners() {
  const { data, error } = await supabase
    .from('banners')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) throw error;

  return data ?? [];
}

// Thêm banner
export async function createBanner(banner) {
  const { data, error } = await supabase
    .from('banners')
    .insert(banner)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Cập nhật banner
export async function updateBanner(id, banner) {
  const { data, error } = await supabase
    .from('banners')
    .update(banner)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Xóa banner
export async function deleteBanner(id) {
  const { error } = await supabase
    .from('banners')
    .delete()
    .eq('id', id)
    .select('id')
    .single();

  if (error) throw error;
}

export async function toggleBanner(id, isActive) {
  return updateBanner(id, {
    is_active: isActive
  });
}
// Lấy banner đang hoạt động cho website khách hàng
export async function getActiveBanners() {
  const { data, error } = await supabase
    .from('banners')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) throw error;

  return data ?? [];
}
