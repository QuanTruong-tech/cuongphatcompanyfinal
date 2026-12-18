import { supabase } from './supabase';
import { createLandingCrud } from './landingCrud';

// ======================================
// GIÁ TRỊ DỊCH VỤ API
// ======================================

export const benefitsApi = createLandingCrud(
  'service_benefits',
  [
    'title',
    'description',
    'icon_name',
    'sort_order',
    'is_active',
  ]
);

// ======================================
// FAQ API
// ======================================

export const faqApi = createLandingCrud(
  'faqs',
  [
    'question',
    'answer',
    'sort_order',
    'is_active',
  ]
);

// ======================================
// LẤY TIÊU ĐỀ KHU VỰC
// ======================================

export async function getSectionHeader(section) {
  const { data, error } = await supabase
    .from('homepage_section_headers')
    .select('*')
    .eq('section', section)
    .single();

  if (error) throw error;

  return data;
}

// ======================================
// CẬP NHẬT TIÊU ĐỀ KHU VỰC
// ======================================

export async function updateSectionHeader(
  section,
  values
) {
  const { data, error } = await supabase
    .from('homepage_section_headers')
    .update({
      eyebrow: values.eyebrow.trim(),
      title: values.title.trim(),
      description: values.description.trim(),
    })
    .eq('section', section)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// ======================================
// PUBLIC: GIÁ TRỊ DỊCH VỤ
// ======================================

export async function getPublicBenefits() {
  const [header, items] = await Promise.all([
    getSectionHeader('benefits'),
    benefitsApi.list({ active: true }),
  ]);

  return {
    header,
    items,
  };
}

// ======================================
// PUBLIC: FAQ
// ======================================

export async function getPublicFaqs() {
  const [header, items] = await Promise.all([
    getSectionHeader('faq'),
    faqApi.list({ active: true }),
  ]);

  return {
    header,
    items,
  };
}