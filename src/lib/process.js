import { createLandingCrud } from './landingCrud';

export const processApi = createLandingCrud('process_steps', [
  'title', 'description', 'icon_name', 'image_url', 'image_alt',
  'is_active', 'is_reference', 'sort_order'
]);
export const getProcessSteps = () => processApi.list();
export const getActiveProcessSteps = () => processApi.list({ active: true });
