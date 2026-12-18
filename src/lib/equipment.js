import { supabase } from './supabase';
import { createLandingCrud } from './landingCrud';

const fields = [
  'name', 'slug', 'summary', 'description', 'brand', 'category',
  'image_url', 'image_alt', 'specifications', 'seo_title',
  'seo_description', 'is_featured', 'is_active', 'is_reference', 'sort_order'
];

export const equipmentApi = createLandingCrud('equipment', fields);
export const getEquipment = () => equipmentApi.list();
export const getActiveEquipment = () => equipmentApi.list({ active: true });
export const getFeaturedEquipment = (limit = 30) =>
  equipmentApi.list({ active: true, featured: true, limit });

export async function getEquipmentBySlug(slug) {
  const { data, error } = await supabase.from('equipment').select(fields.join(',') + ',id')
    .eq('slug', slug).eq('is_active', true).maybeSingle();
  if (error) throw error;
  return data;
}
