import {
  useEffect,
  lazy,
  Suspense,
} from 'react';

import {
  BrowserRouter,
  Link,
  Route,
  Routes,
} from 'react-router-dom';

// ==========================================
// PUBLIC PAGES
// ==========================================

import HomePage from './pages/HomePage.jsx';

import NewsPage from './pages/NewsPage';
import PostDetailPage from './pages/PostDetailPage';

import ServicesPage from './pages/ServicesPage';
import ServiceDetailPage from './pages/ServiceDetailPage';

import EquipmentPage from './pages/EquipmentPage';
import EquipmentDetailPage from './pages/EquipmentDetailPage';

// ==========================================
// LAYOUT & PROTECTED ROUTE
// ==========================================

import PublicLayout from './components/PublicLayout';
import ProtectedRoute from './components/ProtectedRoute';

// ==========================================
// ADMIN CORE
// ==========================================

// ==========================================
// LAZY LOADING ADMIN PAGES
// ==========================================

const AdminLogin = lazy(
  () => import('./admin/AdminLogin')
);

const AdminDashboard = lazy(
  () => import('./admin/AdminDashboard')
);

const AdminLayout = lazy(
  () => import('./admin/AdminLayout')
);

const AdminSettings = lazy(
  () => import('./admin/AdminSettings')
);

const AdminPosts = lazy(
  () => import('./admin/AdminPosts')
);

const AdminFeaturedPosts = lazy(
  () => import('./admin/AdminFeaturedPosts')
);

const AdminBanners = lazy(
  () => import('./admin/AdminBanners')
);

const AdminMedia = lazy(
  () => import('./admin/AdminMedia')
);

const AdminServices = lazy(
  () => import('./admin/AdminServices')
);

const AdminServiceForm = lazy(
  () => import('./admin/AdminServiceForm')
);

const AdminServiceCategories = lazy(
  () => import('./admin/AdminServiceCategories')
);

const AdminEquipment = lazy(
  () => import('./admin/AdminEquipment')
);

const AdminProcess = lazy(
  () => import('./admin/AdminProcess')
);

const AdminGallery = lazy(
  () => import('./admin/AdminGallery')
);

const AdminHomepageSection = lazy(
  () => import('./admin/AdminHomepageSection')
);

const AdminPolicies = lazy(
  () => import('./admin/AdminPolicies')
);


import {
  SiteSettingsProvider,
} from './contexts/SiteSettingsContext';

// ==========================================
// GLOBAL CSS
// ==========================================

import './App.css';
import './styles/landing-content.css';

  import PolicyPage from './pages/PolicyPage';

import {
  policyLinks,
} from './lib/companyContact';

import AboutPage from './pages/AboutPage.jsx';
// ==========================================
// TRANG 404
// ==========================================

function NotFoundPage() {
  useEffect(() => {
    const previousTitle = document.title;

    const notFoundTitle =
      'Không tìm thấy trang | Cường Phát';

    const notFoundDescription =
      'Trang bạn đang tìm không tồn tại. Quay lại trang chủ để xem dịch vụ vệ sinh công nghiệp của Cường Phát.';

    // Lưu metadata hiện tại

    const metadata = [
      [
        'meta[name="description"]',
        notFoundDescription,
      ],
      [
        'meta[property="og:title"]',
        notFoundTitle,
      ],
      [
        'meta[property="og:description"]',
        notFoundDescription,
      ],
      [
        'meta[name="twitter:title"]',
        notFoundTitle,
      ],
      [
        'meta[name="twitter:description"]',
        notFoundDescription,
      ],
    ].map(([selector, content]) => {
      const element =
        document.querySelector(selector);

      const previousContent =
        element?.getAttribute('content');

      element?.setAttribute(
        'content',
        content
      );

      return {
        element,
        previousContent,
      };
    });

    // Tạm thời loại bỏ metadata
    // không phù hợp với trang 404

    const removedMetadata = [
      ...document.querySelectorAll(
        'link[rel="canonical"], meta[property="og:url"], script[type="application/ld+json"]'
      ),
    ].map(element => ({
      element,
      parent: element.parentNode,
      nextSibling: element.nextSibling,
    }));

    removedMetadata.forEach(({ element }) => {
      element.remove();
    });

    // Ngăn Google index trang 404

    const robots = document.createElement('meta');

    robots.name = 'robots';
    robots.content = 'noindex, follow';

    document.head.appendChild(robots);

    document.title = notFoundTitle;

    window.scrollTo({
      top: 0,
      behavior: 'auto',
    });

    // Khôi phục metadata khi rời trang

    return () => {
      document.title = previousTitle;

      metadata.forEach(
        ({ element, previousContent }) => {
          if (!element) return;

          if (previousContent != null) {
            element.setAttribute(
              'content',
              previousContent
            );
          } else {
            element.removeAttribute('content');
          }
        }
      );

      robots.remove();

      [...removedMetadata]
        .reverse()
        .forEach(
          ({ element, parent, nextSibling }) => {
            if (!parent) return;

            if (nextSibling?.parentNode === parent) {
              parent.insertBefore(
                element,
                nextSibling
              );
            } else {
              parent.appendChild(element);
            }
          }
        );
    };
  }, []);

  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
      >
        Bỏ qua điều hướng
      </a>

      <main
        className="not-found"
        id="main-content"
        tabIndex={-1}
      >
        <p className="eyebrow">
          Trang không tồn tại
        </p>

        <h1>
          Không tìm thấy nội dung bạn cần.
        </h1>

        <Link
          className="button button--primary"
          to="/"
        >
          Quay về trang chủ
        </Link>
      </main>
    </>
  );
}

function PageLoading() {
  return (
    <div
      className="cp-page-loading"
      role="status"
    >
      <span
        className="cp-page-loading-spinner"
        aria-hidden="true"
      />

      <span>Đang tải nội dung...</span>
    </div>
  );
}

// ==========================================
// MAIN APPLICATION
// ==========================================

export default function App() {
  return (
    <BrowserRouter>

      <SiteSettingsProvider>
  <Suspense fallback={<PageLoading />}>
        <Routes>

          {/* ================================
              TRANG CHỦ
          ================================ */}

          <Route
            path="/"
            element={<HomePage />}
          />

          {/* ================================
              PUBLIC WEBSITE
          ================================ */}

          <Route element={<PublicLayout />}>

            {/* DANH SÁCH TIN TỨC */}
            <Route
  path="/gioi-thieu"
  element={<AboutPage />}
/>

            <Route
              path="/tin-tuc"
              element={<NewsPage />}
            />

            {/* CHI TIẾT TIN TỨC */}

            <Route
              path="/tin-tuc/:slug"
              element={<PostDetailPage />}
            />

            {/* DANH SÁCH DỊCH VỤ */}

            <Route
              path="/dich-vu"
              element={<ServicesPage />}
            />

            {/* CHI TIẾT DỊCH VỤ */}

            <Route
              path="/dich-vu/:slug"
              element={<ServiceDetailPage />}
            />

            {/* DANH SÁCH THIẾT BỊ */}

            <Route
              path="/thiet-bi"
              element={<EquipmentPage />}
            />

            {/* CHI TIẾT THIẾT BỊ */}

            <Route
              path="/thiet-bi/:slug"
              element={<EquipmentDetailPage />}
            />

            {policyLinks.map(policy => (
  <Route
    key={policy.href}
    path={policy.href}
    element={
      <PolicyPage policy={policy} />
    }
  />
))}

          </Route>

          {/* ================================
              ADMIN LOGIN
          ================================ */}

          <Route
            path="/admin/login"
            element={<AdminLogin />}
          />

          {/* ================================
              PROTECTED ADMIN
          ================================ */}

          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >

            {/* ==============================
                TỔNG QUAN
            ============================== */}

            <Route
              index
              element={<AdminDashboard />}
            />

            {/* ==============================
                BANNER TRANG CHỦ
            ============================== */}

            <Route
              path="banners"
              element={<AdminBanners />}
            />

            {/* ==============================
                QUẢN LÝ TIN TỨC
            ============================== */}

            <Route
              path="posts"
              element={<AdminPosts />}
            />

            <Route
              path="featured"
              element={<AdminFeaturedPosts />}
            />

            {/* ==============================
                QUẢN LÝ DỊCH VỤ
            ============================== */}

            <Route
              path="services"
              element={<AdminServices />}
            />

            <Route
              path="services/new"
              element={<AdminServiceForm />}
            />

            <Route
              path="services/:id/edit"
              element={<AdminServiceForm />}
            />

            <Route
              path="service-categories"
              element={<AdminServiceCategories />}
            />

            {/* ==============================
                QUẢN LÝ THIẾT BỊ
            ============================== */}

            <Route
              path="equipment"
              element={<AdminEquipment />}
            />

            <Route
              path="equipment/new"
              element={<AdminEquipment mode="form" />}
            />

            <Route
              path="equipment/:id/edit"
              element={<AdminEquipment mode="form" />}
            />

            {/* ==============================
                QUẢN LÝ QUY TRÌNH
            ============================== */}

            <Route
              path="process"
              element={<AdminProcess />}
            />

            <Route
              path="process/new"
              element={<AdminProcess mode="form" />}
            />

            <Route
              path="process/:id/edit"
              element={<AdminProcess mode="form" />}
            />

            {/* ==============================
                QUẢN LÝ HÌNH ẢNH LANDING PAGE
            ============================== */}

            <Route
              path="gallery"
              element={<AdminGallery />}
            />

            <Route
              path="gallery/new"
              element={<AdminGallery mode="form" />}
            />

            <Route
              path="gallery/:id/edit"
              element={<AdminGallery mode="form" />}
            />

            {/* ==============================
                THƯ VIỆN HÌNH ẢNH
            ============================== */}

            <Route
              path="media"
              element={<AdminMedia />}
            />

            {/* ==============================
                CÀI ĐẶT WEBSITE
            ============================== */}

            <Route
              path="settings"
              element={<AdminSettings />}
            />

          
          <Route
  path="benefits"
  element={
    <AdminHomepageSection
      kind="benefits"
    />
  }
/>

<Route
  path="benefits/new"
  element={
    <AdminHomepageSection
      kind="benefits"
      mode="form"
    />
  }
/>

<Route
  path="benefits/:id/edit"
  element={
    <AdminHomepageSection
      kind="benefits"
      mode="form"
    />
  }
/>

{/* ==============================
    QUẢN LÝ CÂU HỎI THƯỜNG GẶP
============================== */}

<Route
  path="faq"
  element={
    <AdminHomepageSection
      kind="faq"
    />
  }
/>

<Route
  path="faq/new"
  element={
    <AdminHomepageSection
      kind="faq"
      mode="form"
    />
  }
/>

<Route
  path="faq/:id/edit"
  element={
    <AdminHomepageSection
      kind="faq"
      mode="form"
    />
  }
/>
<Route
  path="policies"
  element={<AdminPolicies />}
/>
</Route>

          {/* ================================
              TRANG KHÔNG TỒN TẠI
          ================================ */}

          <Route
            path="*"
            element={<NotFoundPage />}
          />

        </Routes>
          </Suspense>

      </SiteSettingsProvider>

    </BrowserRouter>
  );
}