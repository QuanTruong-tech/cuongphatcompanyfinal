import { supabase } from './supabase';

export function createLandingCrud(table, fields) {
  const clean = (input) => Object.fromEntries(
    fields.filter(key => input[key] !== undefined).map(key => [key, input[key]])
  );

  async function list({ active = false, featured = false, limit } = {}) {
    let query = supabase.from(table).select(fields.join(',') + ',id,created_at,updated_at');
    if (active) query = query.eq('is_active', true);
    if (featured) query = query.eq('is_featured', true);
    query = query.order('sort_order').order('id');
    if (Number.isInteger(limit) && limit > 0) query = query.limit(limit);
    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
  }

  async function get(id) {
    const { data, error } = await supabase.from(table).select('*').eq('id', id).single();
    if (error) throw error;
    return data;
  }

  async function save(input, id) {
    const payload = clean(input);
    const query = id
      ? supabase.from(table).update(payload).eq('id', id)
      : supabase.from(table).insert(payload);
    const { data, error } = await query.select().single();
    if (error) throw error;
    return data;
  }

  async function remove(id) {
    const { error } = await supabase.from(table).delete().eq('id', id).select('id').single();
    if (error) throw error;
  }

  return { list, get, save, remove };
}
