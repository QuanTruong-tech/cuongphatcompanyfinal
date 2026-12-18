import {
  useEffect,
  useState,
  useMemo,
} from 'react';

import {
  Link,
  useParams,
} from 'react-router-dom';

import {
  ChevronRight,
  ArrowLeft,
  RefreshCw,
  BriefcaseBusiness,
} from 'lucide-react';

import DOMPurify from 'dompurify';

import {
  getServiceBySlug,
  getPublishedServices,
} from '../lib/services';

import {
  getActiveServiceCategories,
} from '../lib/serviceCategories';

import {
  useSiteSettings,
} from '../contexts/SiteSettingsContext';

import ServiceContactBox
  from '../components/ServiceContactBox';

import RelatedServices
  from '../components/RelatedServices';

import '../styles/services.css';

export default function ServiceDetailPage() {
  const { slug } = useParams();

  const { settings } = useSiteSettings();

  const [service, setService] = useState(null);

  const [categories, setCategories] =
    useState([]);

  const [relatedServices, setRelatedServices] =
    useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const [reload, setReload] = useState(0);

  // =====================================
  // LẤY DỮ LIỆU DỊCH VỤ
  // =====================================

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setLoading(true);
      setError('');
      setService(null);
      setRelatedServices([]);

      try {
        const [
          serviceData,
          categoryData,
        ] = await Promise.all([
          getServiceBySlug(slug),
          getActiveServiceCategories(),
        ]);

        if (cancelled) return;

        setCategories(categoryData);

        if (!serviceData) {
          return;
        }

        // Không hiển thị dịch vụ thuộc
        // danh mục đã bị vô hiệu hóa

        const categoryVisible =
          !serviceData.category_id ||
          categoryData.some(
            category =>
              category.id === serviceData.category_id
          );

        if (!categoryVisible) {
          return;
        }

        setService(serviceData);

        let relatedData =
          await getPublishedServices(
            serviceData.category_id
          );

        if (cancelled) return;

        relatedData = relatedData.filter(
          item =>
            item.id !== serviceData.id &&
            (
              !item.category_id ||
              categoryData.some(
                category =>
                  category.id === item.category_id
              )
            )
        );

        // Nếu không có dịch vụ cùng danh mục,
        // lấy các dịch vụ công khai khác.

        if (relatedData.length === 0) {
          relatedData =
            await getPublishedServices();

          if (cancelled) return;

          relatedData = relatedData.filter(
            item =>
              item.id !== serviceData.id &&
              (
                !item.category_id ||
                categoryData.some(
                  category =>
                    category.id === item.category_id
                )
              )
          );
        }

        setRelatedServices(
          relatedData.slice(0, 3)
        );

      } catch (err) {
        console.error('Load service detail:', err);

        if (!cancelled) {
          setError(
            'Không thể tải thông tin dịch vụ.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };

  }, [slug, reload]);

  // =====================================
  // CUỘN LÊN ĐẦU TRANG
  // =====================================

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  // =====================================
  // LÀM SẠCH HTML
  // =====================================

  const safeContent = useMemo(() => {
    return DOMPurify.sanitize(
      service?.content || '',
      {
        USE_PROFILES: {
          html: true,
        },

        FORBID_TAGS: [
          'script',
          'iframe',
          'object',
          'embed',
          'form',
          'style',
        ],
      }
    );
  }, [service?.content]);

  // =====================================
  // SEO CƠ BẢN
  // =====================================

  useEffect(() => {
    if (loading || error) return;

    const brandName =
      settings?.brand_name || 'Cường Phát';

    const previousTitle = document.title;

    document.title = service
      ? (
          service.seo_title ||
          `${service.title} | ${brandName}`
        )
      : `Không tìm thấy dịch vụ | ${brandName}`;

    const description = service
      ? (
          service.seo_description ||
          service.excerpt ||
          `${service.title} tại ${brandName}.`
        )
      : 'Dịch vụ không tồn tại hoặc chưa được xuất bản.';

    let meta = document.querySelector(
      'meta[name="description"]'
    );

    const createdMeta = !meta;

    if (!meta) {
      meta = document.createElement('meta');

      meta.name = 'description';

      document.head.appendChild(meta);
    }

    const previousDescription =
      meta.getAttribute('content');

    meta.setAttribute('content', description);

    let robots = null;

    if (!service) {
      robots = document.createElement('meta');

      robots.name = 'robots';
      robots.content = 'noindex, follow';

      document.head.appendChild(robots);
    }

    return () => {
      document.title = previousTitle;

      if (createdMeta) {
        meta.remove();
      } else if (previousDescription === null) {
        meta.removeAttribute('content');
      } else {
        meta.setAttribute(
          'content',
          previousDescription
        );
      }

      robots?.remove();
    };

  }, [service, settings?.brand_name, loading, error]);

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <main
        id="main-content"
        className="cp-services-page"
      >
        <div className="cp-services-container">

          <div
            className="cp-services-state"
            role="status"
          >
            <RefreshCw
              size={34}
              className="cp-services-spinner"
            />

            <p>Đang tải thông tin dịch vụ...</p>
          </div>

        </div>
      </main>
    );
  }

  // =====================================
  // ERROR
  // =====================================

  if (error) {
    return (
      <main
        id="main-content"
        className="cp-services-page"
      >
        <div className="cp-services-container">

          <div
            className="cp-services-state"
            role="alert"
          >
            <h3>Đã xảy ra lỗi</h3>

            <p>{error}</p>

            <button
              type="button"
              onClick={() =>
                setReload(value => value + 1)
              }
            >
              Thử lại
            </button>
          </div>

        </div>
      </main>
    );
  }

  // =====================================
  // KHÔNG TÌM THẤY DỊCH VỤ
  // =====================================

  if (!service) {
    return (
      <main
        id="main-content"
        className="cp-services-page"
      >
        <div className="cp-services-container">

          <div className="cp-services-state">

            <BriefcaseBusiness size={48} />

            <h3>Không tìm thấy dịch vụ</h3>

            <p>
              Dịch vụ không tồn tại hoặc
              chưa được xuất bản.
            </p>

            <Link
              to="/dich-vu"
              className="cp-service-back-link"
            >
              <ArrowLeft size={18} />

              Quay về danh sách dịch vụ
            </Link>

          </div>

        </div>
      </main>
    );
  }

  const bannerImage =
    service.banner_url ||
    service.thumbnail_url;

  // =====================================
  // GIAO DIỆN CHÍNH
  // =====================================

  return (
    <main
      id="main-content"
      className="cp-services-page"
    >

      {/* HERO */}

      <section className="cp-services-hero">

        <div className="cp-services-container">

          <nav
            className="cp-services-breadcrumb"
            aria-label="Breadcrumb"
          >
            <Link to="/">Trang chủ</Link>

            <ChevronRight size={15} />

            <Link to="/dich-vu">Dịch vụ</Link>

            <ChevronRight size={15} />

            <span aria-current="page">
              {service.title}
            </span>
          </nav>

          {service.category?.is_active && (
            <p className="cp-services-eyebrow">
              {service.category.name}
            </p>
          )}

          <h1>{service.title}</h1>

          {service.excerpt && (
            <p className="cp-services-intro">
              {service.excerpt}
            </p>
          )}

        </div>

      </section>

      {/* NỘI DUNG */}

      <section className="cp-service-detail-section">

        <div className="cp-services-container">

          <div className="cp-service-detail-grid">

            {/* CỘT NỘI DUNG */}

            <article className="cp-service-detail-main">

              {bannerImage && (
                <div className="cp-service-detail-banner">

                  <img
                    src={bannerImage}
                    alt={service.title}
                    decoding="async"
                    fetchPriority="high"
                  />

                </div>
              )}

              {safeContent ? (
                <div
                  className="cp-service-rich-text"
                  dangerouslySetInnerHTML={{
                    __html: safeContent,
                  }}
                />
              ) : (
                <p>
                  Nội dung dịch vụ đang được cập nhật.
                </p>
              )}

              <Link
                to="/dich-vu"
                className="cp-service-back-link"
              >
                <ArrowLeft size={18} />

                Quay về danh sách dịch vụ
              </Link>

            </article>

            {/* SIDEBAR */}

            <aside className="cp-service-detail-sidebar">

              <div className="cp-service-sidebar-panel">

                <h3>Danh mục dịch vụ</h3>

                <nav aria-label="Danh mục dịch vụ">

                  <Link to="/dich-vu">
                    Tất cả dịch vụ

                    <ChevronRight size={16} />
                  </Link>

                  {categories.map(category => (
                    <Link
                      key={category.id}
                      to={
                        `/dich-vu?category=${encodeURIComponent(
                          category.slug
                        )}`
                      }
                      className={
                        category.id === service.category_id
                          ? 'active'
                          : ''
                      }
                    >
                      {category.name}

                      <ChevronRight size={16} />
                    </Link>
                  ))}

                </nav>

              </div>

              <ServiceContactBox />

            </aside>

          </div>

          {/* DỊCH VỤ LIÊN QUAN */}

          <RelatedServices
            services={relatedServices}
            currentServiceId={service.id}
          />

        </div>

      </section>

    </main>
  );
}