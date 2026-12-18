import { Outlet } from 'react-router-dom';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';

export default function PublicLayout() {
  return (
    <>
      <SiteHeader />

      <Outlet />

      <SiteFooter />
    </>
  );
}