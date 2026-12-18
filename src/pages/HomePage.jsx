
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Brush,
  Shield,
  Sparkles,
} from 'lucide-react';

import {
  useEffect,
  useState,
} from 'react';

import { getActiveBanners } from '../lib/banners.js';

import {
  publicCompany,
} from '../config/public-company.js';

import cleaningHero
  from '../assets/cleaning-hero.jpg';

import cleaningHeroSmall
  from '../assets/cleaning-hero-600.jpg';

import {
  useSiteSettings,
} from '../contexts/SiteSettingsContext';

// =====================================
// LAYOUT
// =====================================

import SiteHeader
  from '../components/SiteHeader.jsx';

import SiteFooter
  from '../components/SiteFooter.jsx';

import SectionHeading
  from '../components/SectionHeading.jsx';

// =====================================
// LANDING PAGE SECTIONS
// =====================================

import AboutSection
  from '../components/AboutSection.jsx';

import FeaturedServices
  from '../components/FeaturedServices.jsx';

import FeaturedNews
  from '../components/FeaturedNews.jsx';

import EquipmentSection
  from '../components/EquipmentSection.jsx';

import ProcessSection from '../components/LandingProcessSection.jsx';

import GallerySection
  from '../components/GallerySection.jsx';
  import {
  BenefitsSection,
  FAQSection,
} from '../components/HomepageTextSections';

import ContactSection
  from '../components/ContactSection.jsx';


const companyServiceArea = `${publicCompany.serviceArea.city}, ${publicCompany.serviceArea.country}`









function ResponsiveImage({
  image,
  smallImage,
  alt,
  width,
  height,
  sizes,
  ...imageProps
}) {
  return (
    <img
      src={image}
      srcSet={`${smallImage} 600w, ${image} ${width}w`}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt}
      {...imageProps}
    />
  )
}

function ConfirmationLabel({ children = 'Chờ công ty xác nhận' }) {
  return <span className="confirmation-label">{children}</span>
}

function ImageNote({ children = 'Ảnh minh họa — chưa xác nhận là dự án Cường Phát' }) {
  return <span className="image-note">{children}</span>
}

function HeroSection() {
  const [banners, setBanners] = useState([])
  const [activeIndex, setActiveIndex] = useState(0)

  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  // Lấy banner từ Supabase
  useEffect(() => {
    let cancelled = false

    async function loadBanners() {
      try {
        const data = await getActiveBanners()

        if (!cancelled) {
          setBanners(data)
          setActiveIndex(0)
        }
      } catch (error) {
        console.error('Lỗi tải banner:', error.message)
      }
    }

    loadBanners()

    return () => {
      cancelled = true
    }
  }, [])
  // =====================================
// AUTO PLAY BANNER
// =====================================

useEffect(() => {
  if (
    banners.length <= 1 ||
    isHovered ||
    isFocused
  ) {
    return;
  }

  const timer = window.setInterval(() => {

    if (
      document.hidden ||
      window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches
    ) {
      return;
    }

    setActiveIndex(previous =>
      (previous + 1) % banners.length
    );

  }, 5000);

  return () => {
    window.clearInterval(timer);
  };

}, [
  banners.length,
  activeIndex,
  isHovered,
  isFocused,
]);

  // Banner dự phòng nếu database chưa có dữ liệu
  const defaultBanner = {
    title: 'Dịch vụ vệ sinh công nghiệp tại Hà Nội',
    description:
      'Cường Phát cung cấp các dịch vụ vệ sinh chuyên nghiệp cho tòa nhà, văn phòng, nhà xưởng và nhiều loại không gian khác.',
    image_url: cleaningHero,
    mobile_image_url: cleaningHeroSmall,
    image_alt:
      'Nhân viên làm sạch văn phòng bằng máy chà sàn công nghiệp',
    button_text: 'Khám phá dịch vụ',
    button_link: '#services'
  }

  const banner = banners[activeIndex] || defaultBanner

  const buttonLink =
    /^(#[\w-]+|\/(?![\/\\])|https?:\/\/)/i.test(
      banner.button_link || ''
    )
      ? banner.button_link
      : '#services'

  function nextBanner() {
    setActiveIndex((previous) =>
      (previous + 1) % banners.length
    )
  }

  function previousBanner() {
    setActiveIndex((previous) =>
      (previous - 1 + banners.length) % banners.length
    )
  }

  return (
  <section
  className="hero-section"
  id="home"
  aria-labelledby="hero-title"

  onMouseEnter={() =>
    setIsHovered(true)
  }

  onMouseLeave={() =>
    setIsHovered(false)
  }

  onFocusCapture={() =>
    setIsFocused(true)
  }

  onBlurCapture={event => {
    if (
      !event.currentTarget.contains(
        event.relatedTarget
      )
    ) {
      setIsFocused(false);
    }
  }}
>
      <div className="container hero-section__grid">

        <div className="hero-copy">

          <p className="eyebrow">
            <span
              className="eyebrow__line"
              aria-hidden="true"
            />
            Dịch vụ vệ sinh công nghiệp chuyên nghiệp
          </p>

          <h1 id="hero-title">
            {banner.title || defaultBanner.title}
          </h1>

          <p className="hero-copy__description">
            {banner.description || defaultBanner.description}
          </p>

          <div className="hero-actions">

            <a
              className="button button--primary"
              href={buttonLink}
            >
              {banner.button_text || 'Khám phá dịch vụ'}

              <ArrowUpRight
                size={17}
                aria-hidden="true"
              />
            </a>

            <a
              className="button button--outline"
              href="#contact"
            >
              Liên hệ tư vấn
            </a>

          </div>

          <a
            className="text-link hero-copy__more"
            href="#about"
          >
            Tìm hiểu về Cường Phát

            <ArrowDown
              size={16}
              aria-hidden="true"
            />
          </a>

        </div>

        <div className="hero-visual">

          <div className="hero-visual__image-frame">

            <picture>
              {banner.mobile_image_url && (
                <source
                  media="(max-width: 600px)"
                  srcSet={banner.mobile_image_url}
                />
              )}

              <img
  className="hero-visual__image cp-hero-animated"
                src={banner.image_url || cleaningHero}
                alt={banner.image_alt || defaultBanner.image_alt}
                width={1020}
                height={768}
                fetchPriority="high"
                decoding="async"
                onError={(event) => {
                  const image = event.currentTarget

                  if (!image.dataset.fallback) {
                    image.dataset.fallback = 'true'

                    image.parentElement
                      .querySelectorAll('source')
                      .forEach((source) =>
                        source.removeAttribute('srcset')
                      )

                    image.src = cleaningHero
                  }
                }}
                key={`${activeIndex}-${banner.image_url}`}
              />
            </picture>

            <span className="photo-caption">
              Ảnh minh họa
            </span>

            {banners.length > 1 && (
              <>
                <button
                  type="button"
                  className="cp-hero-arrow cp-hero-prev"
                  onClick={previousBanner}
                  aria-label="Banner trước"
                >
                  ‹
                </button>

                <button
                  type="button"
                  className="cp-hero-arrow cp-hero-next"
                  onClick={nextBanner}
                  aria-label="Banner tiếp theo"
                >
                  ›
                </button>
              </>
            )}

          </div>

    
        </div>

      </div>

  
  {/* =====================================
    CHẤM ĐIỀU HƯỚNG BANNER
===================================== */}

{banners.length > 1 && (
  <div
    className="cp-hero-dots"
    aria-label="Điều hướng banner"
  >
    {banners.map((item, index) => (
      <button
        key={item.id}
        type="button"
        className={`cp-hero-dot ${
          index === activeIndex
            ? 'active'
            : ''
        }`}
        onClick={() => setActiveIndex(index)}
        aria-label={`Hiển thị banner ${index + 1}`}
        aria-pressed={index === activeIndex}
      />
    ))}
  </div>
)}

<a className="scroll-cue" href="#about">
  Khám phá thêm

  <ArrowDown
    size={15}
    aria-hidden="true"
  />
</a>

</section>
  )
}




function HomePage() {
  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
      >
        Bỏ qua điều hướng
      </a>

      <SiteHeader />

      <main
        id="main-content"
        tabIndex="-1"
      >

        {/* HERO BANNER */}

        <HeroSection />

        {/* THÔNG TIN CÔNG TY */}

        <div className="company-strip">

          <div className="container company-strip__inner">

            <div>
              <strong>2013</strong>
              <span>Năm thành lập</span>
            </div>

            <div>
              <strong>Hà Nội</strong>
              <span>Khu vực phục vụ</span>
            </div>

            <div>
              <strong>CPTECH</strong>
              <span>Vệ sinh công nghiệp</span>
            </div>

          </div>

        </div>

        {/* GIỚI THIỆU */}

        <AboutSection />

        {/* DỊCH VỤ */}

        <FeaturedServices />

        {/* THIẾT BỊ */}

        <EquipmentSection />

        {/* QUY TRÌNH */}

        <ProcessSection />

        {/* HÌNH ẢNH */}

        <GallerySection />

        {/* LỢI ÍCH */}

        <BenefitsSection />

        {/* TIN TỨC */}

        <FeaturedNews />

        {/* CÂU HỎI THƯỜNG GẶP */}

        <FAQSection />

        {/* LIÊN HỆ */}

        <ContactSection />

      </main>

      <SiteFooter />

    </>
  );
}

export default HomePage;
