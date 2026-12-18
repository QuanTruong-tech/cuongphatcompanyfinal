import {
  useCallback,
  useEffect,
} from 'react';

import {
  Link,
  useParams,
} from 'react-router-dom';

import {
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';

import {
  getEquipmentBySlug,
} from '../lib/equipment';

import usePublicContent
  from '../hooks/usePublicContent';

import {
  ContentState,
  ContentImage,
  ReferenceNote,
} from '../components/LandingContentCommon';

import '../styles/landing-content.css';

// ==========================================
// NỘI DUNG CHI TIẾT THIẾT BỊ
// ==========================================

function EquipmentDetail({ slug }) {

  const load = useCallback(
    () => getEquipmentBySlug(slug),
    [slug]
  );

  const state = usePublicContent(load);

  const item = state.data;

  // Cuộn lên đầu trang

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: 'auto',
    });
  }, [slug]);

  // ========================================
  // SEO
  // ========================================

  useEffect(() => {
    const previousTitle = document.title;

    const description =
      document.querySelector(
        'meta[name="description"]'
      );

    const previousDescription =
      description?.getAttribute('content');

    if (item) {
      document.title =
        item.seo_title ||
        `${item.name} | Cường Phát`;

      const seoDescription =
        item.seo_description ||
        item.summary;

      if (seoDescription) {
        description?.setAttribute(
          'content',
          seoDescription
        );
      }
    } else if (!state.loading && !state.error) {
      document.title =
        'Không tìm thấy thiết bị | Cường Phát';
    }

    return () => {
      document.title = previousTitle;

      if (description) {
        if (previousDescription == null) {
          description.removeAttribute('content');
        } else {
          description.setAttribute(
            'content',
            previousDescription
          );
        }
      }
    };
  }, [
    item,
    state.loading,
    state.error,
  ]);

  // ========================================
  // THÔNG SỐ KỸ THUẬT
  // ========================================

  const specifications =
    item?.specifications &&
    typeof item.specifications === 'object' &&
    !Array.isArray(item.specifications)
      ? Object.entries(item.specifications)
      : [];

  // ========================================
  // GIAO DIỆN
  // ========================================

  return (
    <section className="cp-lp-section cp-lp-equipment-page">

      <div className="container">

        {/* QUAY LẠI DANH SÁCH */}

        <Link
          className="cp-lp-back"
          to="/thiet-bi"
        >
          <ArrowLeft
            size={18}
            aria-hidden="true"
          />

          Tất cả thiết bị
        </Link>

        <ContentState state={state}>

          {item ? (
            <>

              {/* THÔNG TIN CHÍNH */}

              <div className="cp-lp-detail">

                {/* HÌNH ẢNH */}

                <div className="cp-lp-detail-image">

                  <ContentImage
                    src={item.image_url}
                    alt={
                      item.image_alt ||
                      item.name
                    }
                    loading="eager"
                  />

                </div>

                {/* THÔNG TIN THIẾT BỊ */}

                <div className="cp-lp-detail-info">

                  {item.category && (
                    <span className="cp-lp-eyebrow">
                      {item.category}
                    </span>
                  )}

                  <h1>
                    {item.name}
                  </h1>

                  <ReferenceNote item={item} />

                  {item.summary && (
                    <p>{item.summary}</p>
                  )}

                  {item.brand && (
                    <p>
                      <strong>Thương hiệu:</strong>
                      {' '}{item.brand}
                    </p>
                  )}

                  <Link
                    className="cp-lp-link-button"
                    to="/#contact"
                  >
                    Liên hệ tư vấn

                    <ArrowRight
                      size={18}
                      aria-hidden="true"
                    />
                  </Link>

                </div>

              </div>

              {/* GIỚI THIỆU THIẾT BỊ */}

              {item.description && (
                <div className="cp-lp-detail-panel">

                  <h2>
                    Giới thiệu thiết bị
                  </h2>

                  <p className="cp-lp-description">
                    {item.description}
                  </p>

                </div>
              )}

              {/* THÔNG SỐ KỸ THUẬT */}

              {specifications.length > 0 && (
                <div className="cp-lp-detail-panel">

                  <h2>
                    Thông số kỹ thuật
                  </h2>

                  <dl className="cp-lp-specs">

                    {specifications.map(
                      ([key, value]) => (
                        <div key={key}>

                          <dt>{key}</dt>

                          <dd>
                            {value == null
                              ? '—'
                              : typeof value === 'object'
                                ? JSON.stringify(value)
                                : String(value)}
                          </dd>

                        </div>
                      )
                    )}

                  </dl>

                </div>
              )}

            </>
          ) : (

            /* KHÔNG TÌM THẤY THIẾT BỊ */

            <div className="cp-lp-state">

              <h1>
                Không tìm thấy thiết bị
              </h1>

              <p>
                Thiết bị có thể đã được ẩn
                hoặc đường dẫn không còn tồn tại.
              </p>

              <Link
                className="cp-lp-link-button"
                to="/thiet-bi"
              >
                Xem danh sách thiết bị
              </Link>

            </div>

          )}

        </ContentState>

      </div>

    </section>
  );
}

// ==========================================
// COMPONENT TRANG CHI TIẾT
// ==========================================

function EquipmentDetailPage() {
  const { slug } = useParams();

  return (
    <EquipmentDetail
      key={slug}
      slug={slug}
    />
  );
}

// ==========================================
// EXPORT DEFAULT - BẮT BUỘC PHẢI CÓ
// ==========================================

export default EquipmentDetailPage;