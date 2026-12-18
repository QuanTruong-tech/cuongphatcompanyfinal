import {
  useCallback,
  useEffect,
} from 'react';

import {
  Link,
  NavLink,
} from 'react-router-dom';

import {
  ArrowRight,
  Phone,
} from 'lucide-react';

import {
  policyLinks,
  getCompanyContact,
} from '../lib/companyContact';

import { getPublishedPolicy }
  from '../lib/policies';

import usePublicContent
  from '../hooks/usePublicContent';

import { useSiteSettings }
  from '../contexts/SiteSettingsContext';

import '../styles/policies.css';

// ======================================
// NỘI DUNG TRANG CHÍNH SÁCH
// ======================================

function PolicyContent({ policy }) {

  const { settings } = useSiteSettings();

  const contact = getCompanyContact(settings);

  const load = useCallback(
    () => getPublishedPolicy(policy.href),
    [policy.href]
  );

  const state = usePublicContent(load);

  const item = state.data;

  const title = item?.title || policy.label;

  // ======================================
  // PAGE TITLE & SEO
  // ======================================

  useEffect(() => {

    window.scrollTo({
      top: 0,
      behavior: 'auto',
    });

  }, [policy.href]);

  useEffect(() => {

    const previousTitle = document.title;

    document.title = `${title} | Cường Phát`;

    let robots;

    if (!item || state.error) {
      robots = document.createElement('meta');

      robots.name = 'robots';
      robots.content = 'noindex, follow';

      document.head.appendChild(robots);
    }

    return () => {
      document.title = previousTitle;
      robots?.remove();
    };

  }, [title, item, state.error]);

  // ======================================
  // TÁCH NỘI DUNG THÀNH ĐOẠN VĂN
  // ======================================

  const lines = (item?.content || '')
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  // ======================================
  // GIAO DIỆN PUBLIC
  // ======================================

  return (
    <div className="cp-policy-v2">

      {/* PHẦN TIÊU ĐỀ */}

      <section className="cp-policy-hero">

        <div className="container">

          <nav
            className="cp-policy-breadcrumb"
            aria-label="Đường dẫn trang"
          >

            <Link to="/">
              Trang chủ
            </Link>

            <span>/</span>

            <span aria-current="page">
              {title}
            </span>

          </nav>

          <h1>{title}</h1>

          {item?.updated_at && (
            <p className="cp-policy-date">

              Cập nhật lần cuối:
              {' '}

              {new Date(
                item.updated_at
              ).toLocaleDateString('vi-VN')}

            </p>
          )}

        </div>

      </section>

      {/* NỘI DUNG */}

      <div className="container">

        <div className="cp-policy-layout">

          {/* MENU BÊN TRÁI */}

          <aside className="cp-policy-sidebar">

            <h2>
              Chính sách
            </h2>

            <nav aria-label="Các chính sách">

              {policyLinks.map(link => (
                <NavLink
                  key={link.href}
                  to={link.href}
                  end
                  className={({ isActive }) =>
                    isActive ? 'is-active' : ''
                  }
                >
                  {link.label}
                </NavLink>
              ))}

            </nav>

          </aside>

          {/* NỘI DUNG CHÍNH */}

          <article className="cp-policy-content">

            {state.loading ? (

              <p role="status">
                Đang tải nội dung...
              </p>

            ) : state.error ? (

              <div role="alert">

                <p>
                  Không thể tải nội dung chính sách.
                </p>

                <button
                  type="button"
                  onClick={state.retry}
                >
                  Thử lại
                </button>

              </div>

            ) : item ? (

              lines.map((line, index) => {

                if (line.startsWith('## ')) {
                  return (
                    <h2 key={index}>
                      {line.slice(3)}
                    </h2>
                  );
                }

                return (
                  <p key={index}>
                    {line}
                  </p>
                );

              })

            ) : (

              <div className="cp-policy-notice">

                <h2>
                  Nội dung đang được cập nhật
                </h2>

                <p>
                  Vui lòng liên hệ Cường Phát
                  để được cung cấp thông tin
                  chính thức.
                </p>

              </div>

            )}

            {/* LIÊN HỆ CUỐI TRANG */}

            <div className="cp-policy-help">

              <h2>
                Bạn cần thêm thông tin?
              </h2>

              <p>
                Liên hệ Cường Phát để được giải đáp.
              </p>

              {contact.hotlineHref && (
                <a href={contact.hotlineHref}>
                  <Phone size={19} />
                  {contact.hotline}
                </a>
              )}

              <Link to="/#contact">
                Liên hệ tư vấn
                <ArrowRight size={18} />
              </Link>

            </div>

          </article>

        </div>

      </div>

    </div>
  );
}

// ======================================
// EXPORT DEFAULT
// ======================================

export default function PolicyPage({ policy }) {
  return (
    <PolicyContent
      key={policy.href}
      policy={policy}
    />
  );
}