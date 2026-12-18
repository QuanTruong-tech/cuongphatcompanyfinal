
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

import { getFeaturedServices } from '../lib/services';

import {
  getActiveServiceCategories,
} from '../lib/serviceCategories';

import '../styles/featured-services.css';

const MAX_SERVICES = 6;

// =====================================
// SERVICE CARD
// =====================================

function FeaturedServiceCard({ service, index }) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [service.thumbnail_url]);

  const detailUrl =
    `/dich-vu/${encodeURIComponent(service.slug)}`;

  return (
    <article className="cp-fs-card">

      {/* HÌNH ẢNH */}

      <Link
        to={detailUrl}
        className="cp-fs-image"
        aria-label={`Xem chi tiết ${service.title}`}
      >
        {service.thumbnail_url && !imageError ? (
          <img
            src={service.thumbnail_url}
            alt={service.title}
            loading="lazy"
            decoding="async"
            width={640}
            height={400}
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="cp-fs-placeholder">
            <BriefcaseBusiness
              size={48}
              strokeWidth={1.4}
            />
          </div>
        )}

        <span className="cp-fs-number">
          {String(index + 1).padStart(2, '0')}
        </span>

        <span className="cp-fs-image-arrow">
          <ArrowUpRight size={21} />
        </span>

      </Link>

      {/* NỘI DUNG */}

      <div className="cp-fs-body">

        <span className="cp-fs-category">
          {service.category?.name || 'Dịch vụ vệ sinh'}
        </span>

        <h3 className="cp-fs-title">
          <Link to={detailUrl}>
            {service.title}
          </Link>
        </h3>

        <p className="cp-fs-description">
          {service.excerpt ||
            'Khám phá giải pháp vệ sinh phù hợp với nhu cầu của bạn.'}
        </p>

        <div className="cp-fs-card-footer">

          <Link
            to={detailUrl}
            className="cp-fs-detail"
          >
            Xem chi tiết
            <ArrowRight size={18} />
          </Link>

        </div>

      </div>

    </article>
  );
}

// =====================================
// SKELETON LOADING
// =====================================

function ServiceSkeleton() {
  return (
    <div
      className="cp-fs-skeleton"
      aria-hidden="true"
    >
      <div className="cp-fs-skeleton-image" />

      <div className="cp-fs-skeleton-body">
        <div className="cp-fs-skeleton-line short" />
        <div className="cp-fs-skeleton-line title" />
        <div className="cp-fs-skeleton-line" />
        <div className="cp-fs-skeleton-line medium" />
      </div>
    </div>
  );
}

// =====================================
// FEATURED SERVICES
// =====================================

export default function FeaturedServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadServices() {
      setLoading(true);
      setError('');

      try {
        const [serviceData, categoryData] =
          await Promise.all([
            getFeaturedServices(100),
            getActiveServiceCategories(),
          ]);

        if (cancelled) return;

        const activeCategoryIds = new Set(
          categoryData.map(category => category.id)
        );

        const visibleServices = serviceData
          .filter(service =>
            service.status === 'published' &&
            (
              !service.category_id ||
              activeCategoryIds.has(service.category_id)
            )
          )
          .slice(0, MAX_SERVICES);

        setServices(visibleServices);

      } catch (err) {
        console.error('Featured services:', err);

        if (!cancelled) {
          setError('Không thể tải danh sách dịch vụ.');
        }

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadServices();

    return () => {
      cancelled = true;
    };

  }, [reload]);

  return (
    <section
      id="services"
      className="cp-fs-section"
      aria-labelledby="services-title"
      aria-busy={loading}
    >
      <div className="cp-fs-container">

        {/* TIÊU ĐỀ */}

        <header className="cp-fs-heading">

          <span className="cp-fs-eyebrow">
            <span />
            GIẢI PHÁP LÀM SẠCH TOÀN DIỆN
            <span />
          </span>

          <h2 id="services-title">
            Dịch vụ của{' '}
            <strong>Cường Phát</strong>
          </h2>

          <p>
            Cung cấp các giải pháp vệ sinh công nghiệp
            chuyên nghiệp, phù hợp với nhu cầu của
            doanh nghiệp, văn phòng và công trình.
          </p>

        </header>

        {/* LOADING */}

        {loading ? (
          <div
            className="cp-fs-grid"
            role="status"
            aria-label="Đang tải dịch vụ"
          >
            {Array.from({ length: 3 }, (_, index) => (
              <ServiceSkeleton key={index} />
            ))}
          </div>

        ) : error ? (

          /* ERROR */

          <div className="cp-fs-state" role="alert">

            <AlertCircle size={42} />

            <h3>Không thể tải dịch vụ</h3>

            <p>{error}</p>

            <button
              type="button"
              className="cp-fs-retry"
              onClick={() =>
                setReload(value => value + 1)
              }
            >
              <RefreshCw size={16} />
              Thử lại
            </button>

          </div>

        ) : services.length === 0 ? (

          /* EMPTY */

          <div className="cp-fs-state">

            <BriefcaseBusiness size={48} />

            <h3>Khám phá dịch vụ của chúng tôi</h3>

            <p>
              Các dịch vụ nổi bật đang được cập nhật.
            </p>

          </div>

        ) : (

          /* SERVICE GRID */

          <div className="cp-fs-grid">

            {services.map((service, index) => (
              <FeaturedServiceCard
                key={service.id}
                service={service}
                index={index}
              />
            ))}

          </div>

        )}

        {/* VIEW ALL */}

        <div className="cp-fs-actions">

          <Link
            to="/dich-vu"
            className="cp-fs-view-all"
          >
            Khám phá tất cả dịch vụ
            <ArrowRight size={20} />
          </Link>

          <a
            href="#contact"
            className="cp-fs-contact"
          >
            Liên hệ tư vấn
            <ArrowUpRight size={18} />
          </a>

        </div>

      </div>
    </section>
  );
}
