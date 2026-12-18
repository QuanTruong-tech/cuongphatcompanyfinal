import { supabase } from './supabase';

const extensions = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp'
};

export async function uploadLandingImage(file, kind) {
  if (!['equipment', 'process', 'gallery'].includes(kind)) throw new Error('Nhóm ảnh không hợp lệ.');
  if (!file || !extensions[file.type] || file.size === 0 || file.size > 5 * 1024 * 1024) {
    throw new Error('Chỉ chọn ảnh JPG, PNG, WebP không quá 5 MB.');
  }
  // Root-level files remain compatible with media libraries that only list the root.
  const path = kind + '-' + crypto.randomUUID() + '.' + extensions[file.type];
  const bucket = supabase.storage.from('website-media');
  const { error } = await bucket.upload(path, file, {
    contentType: file.type, cacheControl: '3600', upsert: false
  });
  if (error) throw error;
  return bucket.getPublicUrl(path).data.publicUrl;
}
