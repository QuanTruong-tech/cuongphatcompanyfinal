import { useEffect } from 'react';

import {
  ArrowUpRight,
  Shield,
  Sparkles,
  Users,
  ClipboardCheck,
  Phone,
} from 'lucide-react';

import { Link } from 'react-router-dom';

import { publicCompany } from '../config/public-company.js';

import { useSiteSettings } from '../contexts/SiteSettingsContext';

import aboutBanner from '../assets/about-banner.webp';
import aboutCompany from '../assets/about-company.webp';

import './about-page.css';

// ==========================================
// GIÁ TRỊ CỐT LÕI
// ==========================================

const coreValues = [
  {
    icon: Sparkles,
    title: 'Chất lượng',
    description:
      'Chú trọng chất lượng trong từng công việc, hướng đến không gian sạch sẽ, gọn gàng và đáp ứng nhu cầu thực tế của khách hàng.',
  },
  {
    icon: Shield,
    title: 'Uy tín',
    description:
      'Đề cao sự minh bạch, trách nhiệm và tinh thần thực hiện đúng những nội dung đã thống nhất với khách hàng.',
  },
  {
    icon: Users,
    title: 'Tận tâm',
    description:
      'Lắng nghe nhu cầu, tôn trọng khách hàng và hướng đến những giải pháp phù hợp với từng môi trường làm việc.',
  },
  {
    icon: ClipboardCheck,
    title: 'Trách nhiệm',
    description:
      'Quan tâm đến an toàn lao động, môi trường và không ngừng cải thiện chất lượng dịch vụ.',
  },
];

// ==========================================
// TRANG GIỚI THIỆU
// ==========================================

export default function AboutPage() {
  const { settings } = useSiteSettings();

  const brandName =
    settings?.brand_name || 'Cường Phát';

  const hotline =
    settings?.phone || publicCompany.telephone || '';

  const hotlineHref =
    `tel:${hotline.replace(/[^\d+]/g, '')}`;

  const serviceArea =
    publicCompany.serviceArea.city;

  // ==========================================
  // SEO
  // ==========================================

  useEffect(() => {
    const previousTitle = document.title;

    const metaDescription = document.querySelector(
      'meta[name="description"]'
    );

    const previousDescription =
      metaDescription?.getAttribute('content');

    document.title =
      `Giới thiệu ${brandName} | Vệ sinh công nghiệp Hà Nội`;

    metaDescription?.setAttribute(
      'content',
      `Tìm hiểu về ${brandName}, tầm nhìn, sứ mệnh, giá trị cốt lõi và định hướng phát triển trong lĩnh vực vệ sinh công nghiệp.`
    );

    window.scrollTo({
      top: 0,
      behavior: 'instant',
    });

    return () => {
      document.title = previousTitle;

      if (metaDescription) {
        if (previousDescription != null) {
          metaDescription.setAttribute(
            'content',
            previousDescription
          );
        } else {
          metaDescription.removeAttribute('content');
        }
      }
    };
  }, [brandName]);

  return (
    <article className="cp-company-about">

      {/* =====================================
          HERO BANNER
      ===================================== */}

      <section className="cp-company-hero">

        <img
          className="cp-company-hero-image"
          src={aboutBanner}
          alt="Không gian làm việc và dịch vụ vệ sinh công nghiệp"
          fetchPriority="high"
        />

        <div
          className="cp-company-hero-overlay"
          aria-hidden="true"
        />

        <div className="container cp-company-hero-content">

          <nav
            className="cp-company-breadcrumb"
            aria-label="Đường dẫn"
          >
            <Link to="/">Trang chủ</Link>

            <span aria-hidden="true">/</span>

            <span aria-current="page">
              Giới thiệu
            </span>
          </nav>

          <span className="cp-company-eyebrow">
            VỀ {brandName.toUpperCase()}
          </span>

          <h1>
            Kiến tạo không gian sạch,
            nâng tầm chất lượng môi trường
            làm việc.
          </h1>

          <p>
            Hướng đến những giải pháp vệ sinh
            chuyên nghiệp, phù hợp và hiệu quả
            cho doanh nghiệp.
          </p>

          <Link
            to="/#contact"
            className="cp-company-button cp-company-button-light"
          >
            Liên hệ tư vấn
            <ArrowUpRight size={18} />
          </Link>

        </div>

        <span className="cp-company-hero-note">
          Ảnh minh họa
        </span>

      </section>

      {/* =====================================
          GIỚI THIỆU DOANH NGHIỆP
      ===================================== */}

      <section className="cp-company-section">

        <div className="container cp-company-intro">

          <figure className="cp-company-intro-visual">

            <img
              src={aboutCompany}
              alt="Minh họa dịch vụ vệ sinh văn phòng"
              loading="lazy"
              decoding="async"
            />

            <figcaption>
              Hình ảnh minh họa dịch vụ vệ sinh
            </figcaption>

          </figure>

          <div className="cp-company-intro-copy">

            <span className="cp-company-eyebrow">
              VỀ CHÚNG TÔI
            </span>

            <h2>
              {brandName} — Đồng hành cùng
              không gian làm việc của bạn.
            </h2>

            <p>
              {publicCompany.legalName} hoạt động
              trong lĩnh vực vệ sinh công nghiệp,
              hướng đến việc đáp ứng nhu cầu làm sạch
              và chăm sóc không gian của doanh nghiệp,
              văn phòng, tòa nhà và nhà xưởng.
            </p>

            <p>
              Với định hướng lấy khách hàng làm
              trung tâm, Cường Phát chú trọng
              xây dựng phương án vệ sinh phù hợp
              với đặc điểm của từng công trình,
              đồng thời quan tâm đến chất lượng,
              tiến độ và an toàn trong quá trình
              triển khai.
            </p>

            <p>
              Chúng tôi tin rằng một môi trường
              sạch sẽ và được chăm sóc đúng cách
              sẽ góp phần nâng cao chất lượng
              làm việc, hình ảnh doanh nghiệp
              và trải nghiệm của người sử dụng.
            </p>

            <Link
              to="/#services"
              className="cp-company-button"
            >
              Khám phá dịch vụ
              <ArrowUpRight size={18} />
            </Link>

          </div>

        </div>

      </section>

      {/* =====================================
          THÔNG TIN DOANH NGHIỆP
      ===================================== */}

      <section
        className="cp-company-stats"
        aria-label="Thông tin doanh nghiệp"
      >

        <div className="container cp-company-stats-grid">

          <div>
            <strong>2013</strong>
            <span>Năm thành lập</span>
          </div>

          <div>
            <strong>{serviceArea}</strong>
            <span>Khu vực phục vụ</span>
          </div>

          <div>
            <strong>CPTECH</strong>
            <span>Vệ sinh công nghiệp</span>
          </div>

        </div>

      </section>

      {/* =====================================
          TẦM NHÌN VÀ SỨ MỆNH
      ===================================== */}

      <section className="cp-company-section cp-company-soft">

        <div className="container">

          <div className="cp-company-heading">

            <span className="cp-company-eyebrow">
              ĐỊNH HƯỚNG THƯƠNG HIỆU
            </span>

            <h2>Tầm nhìn và sứ mệnh</h2>

          </div>

          <div className="cp-company-mission-grid">

            <div className="cp-company-mission-card">

              <div className="cp-company-icon">
                <Sparkles size={28} />
              </div>

              <h3>Tầm nhìn</h3>

              <p>
                Trở thành đối tác đáng tin cậy
                trong lĩnh vực vệ sinh công nghiệp
                tại Hà Nội, từng bước nâng cao
                chất lượng dịch vụ và năng lực
                phục vụ để đáp ứng nhu cầu ngày
                càng đa dạng của khách hàng.
              </p>

            </div>

            <div className="cp-company-mission-card">

              <div className="cp-company-icon">
                <Shield size={28} />
              </div>

              <h3>Sứ mệnh</h3>

              <p>
                Mang đến những giải pháp vệ sinh
                phù hợp với nhu cầu thực tế,
                góp phần xây dựng môi trường
                làm việc sạch sẽ, an toàn và
                chuyên nghiệp, đồng thời tạo dựng
                mối quan hệ hợp tác lâu dài
                với khách hàng.
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* =====================================
          GIÁ TRỊ CỐT LÕI
      ===================================== */}

      <section className="cp-company-section">

        <div className="container">

          <div className="cp-company-heading">

            <span className="cp-company-eyebrow">
              NỀN TẢNG PHÁT TRIỂN
            </span>

            <h2>Giá trị cốt lõi</h2>

            <p>
              Những giá trị định hướng hoạt động
              và sự phát triển của Cường Phát.
            </p>

          </div>

          <div className="cp-company-values-grid">

            {coreValues.map(item => {
              const Icon = item.icon;

              return (
                <div
                  className="cp-company-value-card"
                  key={item.title}
                >

                  <div className="cp-company-icon">
                    <Icon
                      size={26}
                      aria-hidden="true"
                    />
                  </div>

                  <h3>{item.title}</h3>

                  <p>{item.description}</p>

                </div>
              );
            })}

          </div>

        </div>

      </section>

      {/* =====================================
          ĐỊNH HƯỚNG PHÁT TRIỂN
      ===================================== */}

      <section className="cp-company-section cp-company-soft">

        <div className="container">

          <div className="cp-company-heading">

            <span className="cp-company-eyebrow">
              PHÁT TRIỂN BỀN VỮNG
            </span>

            <h2>
              Hướng đến chất lượng và sự
              phát triển lâu dài
            </h2>

          </div>

          <div className="cp-company-direction">

            <div>
              <h3>Nâng cao chất lượng dịch vụ</h3>

              <p>
                Cải thiện quy trình làm việc và
                phương án triển khai phù hợp
                với yêu cầu của từng khách hàng.
              </p>
            </div>

            <div>
              <h3>Phát triển nguồn nhân lực</h3>

              <p>
                Chú trọng kỹ năng, tinh thần
                trách nhiệm và ý thức an toàn
                trong quá trình làm việc.
              </p>
            </div>

            <div>
              <h3>Ứng dụng thiết bị phù hợp</h3>

              <p>
                Hướng đến việc lựa chọn máy móc
                và phương pháp vệ sinh phù hợp
                với từng loại không gian.
              </p>
            </div>

          </div>

        </div>

      </section>

      {/* =====================================
          KÊU GỌI LIÊN HỆ
      ===================================== */}

      <section className="cp-company-section">

        <div className="container">

          <div className="cp-company-contact">

            <div>

              <h2>
                Đồng hành cùng doanh nghiệp
                của bạn.
              </h2>

              <p>
                Hãy liên hệ với Cường Phát
                để trao đổi về nhu cầu vệ sinh
                và phương án dịch vụ phù hợp.
              </p>

            </div>

            <div className="cp-company-contact-actions">

              <Link
                to="/#contact"
                className="cp-company-button cp-company-button-light"
              >
                Liên hệ tư vấn
                <ArrowUpRight size={18} />
              </Link>

              {hotline && (
                <a
                  href={hotlineHref}
                  className="cp-company-hotline"
                >
                  <Phone size={18} />
                  {hotline}
                </a>
              )}

            </div>

          </div>

        </div>

      </section>

    </article>
  );
}