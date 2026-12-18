import { createLandingCrud } from './landingCrud';

export const galleryApi = createLandingCrud('gallery_images', [
  'title', 'description', 'category', 'image_url', 'image_alt',
  'is_active', 'is_reference', 'sort_order'
]);
export const getGalleryImages = () => galleryApi.list();
export const getActiveGalleryImages = () => galleryApi.list({ active: true });
