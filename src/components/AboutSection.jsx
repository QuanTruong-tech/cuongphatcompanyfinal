import {
  useEffect,
  useState,
} from 'react';

import { Link } from 'react-router-dom';

import {
  ArrowUpRight,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Building2,
} from 'lucide-react';

import DOMPurify from 'dompurify';

import {
  useSiteSettings,
} from '../contexts/SiteSettingsContext';

import {
  getActiveAboutHighlights,
} from '../lib/about';

import cleaningOffice
  from '../assets/cleaning-office.jpg';

import '../styles/about-section.css';

// =====================================
// DANH SÁCH ICON ĐƯỢC HỖ TRỢ
// =====================================

const ICON_MAP = {
  'check-circle': CheckCircle2,
  'shield-check': ShieldCheck,
  sparkles: Sparkles,
  building: Building2,
};

// =====================================
// DỮ LIỆU DỰ PHÒNG
// =====================================

const DEFAULT_TITLE =
  'Giải pháp vệ sinh công nghiệp chuyên nghiệp.';

const DEFAULT_DESCRIPTION =
  'Cường Phát cung cấp các giải pháp vệ sinh công nghiệp tại Hà Nội, hướng đến không gian sạch sẽ, chỉn chu và phù hợp với nhu cầu của từng khách hàng.';

// =====================================
// COMPONENT
// =====================================

export default function AboutSection() {
  const { settings } = useSiteSettings();

  const [highlights, setHighlights] =
    useState([]);

  // =====================================
  // LẤY ĐIỂM NỔI BẬT TỪ SUPABASE
  // =====================================

  useEffect(() => {
    let cancelled = false;

    async function loadHighlights() {
      try {
        const data =
          await getActiveAboutHighlights(
            'summary'
          );

        if (!cancelled) {
          setHighlights(data.slice(0, 4));
        }

      } catch (error) {
        console.error(
          'Load about highlights:',
          error
        );
      }
    }

    loadHighlights();

    return () => {
      cancelled = true;
    };

  }, []);

  // =====================================
  // ĐỒNG BỘ SITE SETTINGS
  // =====================================

  const brandName =
    settings?.brand_name ||
    'Cường Phát';

  const title =
    settings?.about_title ||
    DEFAULT_TITLE;

  const description =
    settings?.about_content ||
    DEFAULT_DESCRIPTION;

  const image =
    settings?.about_image_url ||
    cleaningOffice;

  const safeDescription = DOMPurify.sanitize(
    description,
    {
      ALLOWED_TAGS: [
        'p',
        'br',
        'strong',
        'em',
        'b',
        'i',
      ],
      ALLOWED_ATTR: [],
    }
  );

  // =====================================
  // GIAO DIỆN
  // =====================================

  return (
    <section
      className="cp-about-summary"
      id="about"
      aria-labelledby="about-title"
    >

      <div className="container">

        <div className="cp-about-summary-grid">

          {/* HÌNH ẢNH */}

          <div className="cp-about-summary-visual">

            <div className="cp-about-summary-image">

              <img
                key={image}
                src={image}
                alt={
                  settings?.about_image_url
                    ? `Hình ảnh giới thiệu ${brandName}`
                    : 'Hình ảnh minh họa dịch vụ vệ sinh văn phòng'
                }
                width={1019}
                height={768}
                loading="lazy"
                decoding="async"
                onError={event => {
                  const element =
                    event.currentTarget;

                  if (
                    element.dataset.fallback
                  ) return;

                  element.dataset.fallback =
                    'true';

                  element.src = cleaningOffice;
                }}
              />

              <div className="cp-about-image-overlay" />

              <div className="cp-about-image-brand">

                <Building2
                  size={23}
                  aria-hidden="true"
                />

                <span>{brandName}</span>

              </div>

            </div>

            {!settings?.about_image_url && (
              <p className="cp-about-image-note">
                Hình ảnh minh họa
              </p>
            )}

          </div>

          {/* NỘI DUNG */}

          <div className="cp-about-summary-content">

            <div className="cp-about-eyebrow">

              <span aria-hidden="true" />

              VỀ CHÚNG TÔI

            </div>

            <h2 id="about-title">
              {title}
            </h2>

            <div
              className="cp-about-description"
              dangerouslySetInnerHTML={{
                __html: safeDescription,
              }}
            />

            {/* ĐIỂM NỔI BẬT */}

            {highlights.length > 0 && (

              <ul className="cp-about-highlights">

                {highlights.map(item => {

                  const Icon =
                    ICON_MAP[item.icon] ||
                    CheckCircle2;

                  return (
                    <li key={item.id}>

                      <span className="cp-about-highlight-icon">

                        <Icon
                          size={19}
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />

                      </span>

                      <span>
                        {item.title}
                      </span>

                    </li>
                  );

                })}

              </ul>

            )}

            {/* NÚT ĐIỀU HƯỚNG */}

            <div className="cp-about-actions">

         <Link
  to="/gioi-thieu"
  className="cp-about-primary"
>
  Tìm hiểu thêm

  <ArrowUpRight
    size={18}
    aria-hidden="true"
  />
</Link>

              <Link
                to="/#services"
                className="cp-about-secondary"
              >
                Khám phá dịch vụ
              </Link>

            </div>

          </div>

        </div>

      </div>

    </section>
  );
}