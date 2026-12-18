import { equipmentApi } from '../lib/equipment';
import { processApi } from '../lib/process';
import { galleryApi } from '../lib/gallery';
import {
  benefitsApi,
  faqApi,
} from '../lib/homepageContent';

const common = [
  { key: 'image_url', label: 'Hình ảnh', type: 'image' },
  { key: 'image_alt', label: 'Mô tả ảnh (ALT)' },
  { key: 'sort_order', label: 'Thứ tự hiển thị (số nhỏ xuất hiện trước)', type: 'number' }
];
export const processIcons = [
  'ClipboardCheck', 'Building', 'Check', 'Sparkles',
  'Phone', 'FileText', 'Users', 'Shield', 'Clock', 'Wrench'
];

export const landingConfigs = {
  equipment: {
    title: 'Thiết bị', base: '/admin/equipment', api: equipmentApi, nameKey: 'name',
    fields: [
      { key: 'name', label: 'Tên thiết bị', required: true },
      { key: 'slug', label: 'Đường dẫn SEO (slug)', hint: 'Để trống khi tạo mới để tự sinh từ tên.' },
      { key: 'summary', label: 'Mô tả ngắn', type: 'textarea' },
      { key: 'description', label: 'Mô tả chi tiết', type: 'textarea' },
      { key: 'brand', label: 'Thương hiệu' },
      { key: 'category', label: 'Danh mục' },
      { key: 'specifications', label: 'Thông số kỹ thuật', type: 'specs' },
      { key: 'seo_title', label: 'SEO title' },
      { key: 'seo_description', label: 'SEO description', type: 'textarea' },
      ...common
    ]
  },
  process: {
    title: 'Quy trình', base: '/admin/process', api: processApi, nameKey: 'title',
    fields: [
      { key: 'title', label: 'Tên bước', required: true },
      { key: 'description', label: 'Mô tả bước', type: 'textarea' },
      { key: 'icon_name', label: 'Biểu tượng', type: 'select', options: processIcons },
      ...common
    ]
  },
  gallery: {
    title: 'Hình ảnh dịch vụ', base: '/admin/gallery', api: galleryApi, nameKey: 'title',
    fields: [
      { key: 'title', label: 'Tiêu đề ảnh', required: true },
      { key: 'description', label: 'Mô tả', type: 'textarea' },
      { key: 'category', label: 'Danh mục' },
      ...common.map(f => f.key === 'image_url' ? { ...f, required: true } : f)
    ]
  }
};

// ======================================
// QUẢN LÝ GIÁ TRỊ DỊCH VỤ
// ======================================

landingConfigs.benefits = {
  title: 'Giá trị dịch vụ',
  base: '/admin/benefits',
  api: benefitsApi,
  nameKey: 'title',
  textOnly: true,

  fields: [
    {
      key: 'title',
      label: 'Tên giá trị dịch vụ',
      required: true,
    },
    {
      key: 'description',
      label: 'Nội dung mô tả',
      type: 'textarea',
      required: true,
    },
    {
      key: 'icon_name',
      label: 'Biểu tượng',
      type: 'select',
      options: [
        'Sparkles',
        'Shield',
        'Brush',
        'Check',
        'Clock',
        'Users',
        'ClipboardCheck',
      ],
    },
    {
      key: 'sort_order',
      label: 'Thứ tự hiển thị',
      type: 'number',
    },
  ],
};

// ======================================
// QUẢN LÝ FAQ
// ======================================

landingConfigs.faq = {
  title: 'Câu hỏi thường gặp',
  base: '/admin/faq',
  api: faqApi,
  nameKey: 'question',
  textOnly: true,

  fields: [
    {
      key: 'question',
      label: 'Câu hỏi',
      required: true,
    },
    {
      key: 'answer',
      label: 'Câu trả lời',
      type: 'textarea',
      required: true,
    },
    {
      key: 'sort_order',
      label: 'Thứ tự hiển thị',
      type: 'number',
    },
  ],
};
