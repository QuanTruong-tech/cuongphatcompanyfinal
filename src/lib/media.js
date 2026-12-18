
import { supabase } from './supabase';

const BUCKET = 'website-media';

export async function uploadImage(file) {
  if (!file) {
    throw new Error('Vui lòng chọn hình ảnh.');
  }

  const allowedTypes = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp'
  };

  const extension = allowedTypes[file.type];

  if (!extension) {
    throw new Error('Chỉ hỗ trợ JPG, PNG và WebP.');
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Hình ảnh không được vượt quá 5MB.');
  }

  const fileName = `${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(fileName, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(fileName);

  return data.publicUrl;
}

export async function listImages() {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .list('', {
      limit: 100,
      sortBy: {
        column: 'created_at',
        order: 'desc'
      }
    });

  if (error) throw error;

  return data
    .filter((file) => file.id)
    .map((file) => ({
      ...file,
      url: supabase.storage
        .from(BUCKET)
        .getPublicUrl(file.name).data.publicUrl
    }));
}
