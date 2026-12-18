
import {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  ArrowUpRight,
  Menu,
  X,
} from 'lucide-react';

import {
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import { publicCompany } from '../config/public-company.js';

import {
  useSiteSettings,
} from '../contexts/SiteSettingsContext';

// =====================================
// DANH SÁCH MENU ĐIỀU HƯỚNG
// =====================================

const navigation = [
  { label: 'Trang chủ', id: 'home' },
  { label: 'Giới thiệu', id: 'about' },
  { label: 'Dịch vụ', id: 'services' },
  { label: 'Thiết bị', id: 'equipment' },
  { label: 'Quy trình', id: 'process' },
  { label: 'Hình ảnh', id: 'gallery' },
  { label: 'Tin tức', id: 'featured-news' },
];

// =====================================
// XÁC ĐỊNH MENU THEO URL
// =====================================

function getActiveSection(pathname, hash) {
  if (pathname === '/') {
    return hash.slice(1) || 'home';
  }

  if (
    pathname === '/tin-tuc' ||
    pathname.startsWith('/tin-tuc/')
  ) {
    return 'featured-news';
  }

  if (
    pathname === '/dich-vu' ||
    pathname.startsWith('/dich-vu/')
  ) {
    return 'services';
  }

  if (
    pathname === '/thiet-bi' ||
    pathname.startsWith('/thiet-bi/')
  ) {
    return 'equipment';
  }

  if (
    pathname === '/gioi-thieu' ||
    pathname.startsWith('/gioi-thieu/')
  ) {
    return 'about';
  }

  return '';
}

// =====================================
// CUỘN ĐẾN SECTION
// =====================================

function scrollToSection(sectionId) {
  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const behavior = reducedMotion
    ? 'instant'
    : 'smooth';

  if (sectionId === 'home') {
    window.scrollTo({
      top: 0,
      behavior,
    });

    return true;
  }

  const section = document.getElementById(
    sectionId
  );

  if (!section) {
    return false;
  }

  section.scrollIntoView({
    behavior,
    block: 'start',
  });

  return true;
}

// =====================================
// LOGO CƯỜNG PHÁT
// =====================================

function BrandMark({ onNavigate }) {
  const { settings } = useSiteSettings();

  const brandName =
    settings?.brand_name || 'Cường Phát';

  const slogan =
    settings?.slogan ||
    'VỆ SINH CÔNG NGHIỆP · DỊCH VỤ CHUYÊN NGHIỆP';

  return (
    <Link
      className="brand"
      to="/#home"
      onClick={event =>
        onNavigate(event, 'home')
      }
      aria-label={`${brandName} — về trang chủ`}
    >
      {settings?.logo_url ? (
        <img
          className="brand__logo"
          src={settings.logo_url}
          alt={`Logo ${brandName}`}
          width="64"
          height="64"
        />
      ) : (
        <span
          className="brand__symbol"
          aria-hidden="true"
        >
          CP
        </span>
      )}

      <span className="brand__name">
        {brandName.toUpperCase()}

        <span>{slogan}</span>
      </span>
    </Link>
  );
}

// =====================================
// COMPONENT MENU
// =====================================

function NavigationItem({
  item,
  onNavigate,
  activeSection,
}) {
  const isActive =
    activeSection === item.id;

  return (
    <Link
      to={`/#${item.id}`}
      className={`cp-header-nav-link${
        isActive ? ' is-active' : ''
      }`}
      aria-current={
        isActive ? 'location' : undefined
      }
      onClick={event =>
        onNavigate(event, item.id)
      }
    >
      {item.label}
    </Link>
  );
}

// =====================================
// HEADER WEBSITE
// =====================================

export default function SiteHeader() {
  const { settings } = useSiteSettings();

  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] =
    useState(false);

  const [activeSection, setActiveSection] =
    useState(() =>
      getActiveSection(
        location.pathname,
        location.hash
      )
    );

  const menuButtonRef = useRef(null);
  const headerRef = useRef(null);

  // =====================================
// TỰ ĐỘNG ĐỒNG BỘ CHIỀU CAO HEADER
// =====================================

useEffect(() => {
  const header = headerRef.current;

  if (!header) return;

  const updateHeaderHeight = () => {
    const height = Math.ceil(
      header.getBoundingClientRect().height
    );

    document.documentElement.style.setProperty(
      '--cp-header-height',
      `${height}px`
    );
  };

  // Đo chiều cao Header khi tải trang

  updateHeaderHeight();

  // Theo dõi khi Header thay đổi kích thước

  const observer = new ResizeObserver(
    updateHeaderHeight
  );

  observer.observe(header);

  return () => {
    observer.disconnect();

    document.documentElement.style.removeProperty(
      '--cp-header-height'
    );
  };
}, []);

  // Tạm dừng Scroll Spy khi đang cuộn
  // đến mục được người dùng lựa chọn.

  const scrollLockRef = useRef(0);

  const hotline =
    settings?.phone ||
    publicCompany.telephone ||
    '';

  // =====================================
  // ĐÓNG MENU MOBILE
  // =====================================

  function closeMenu() {
    setMenuOpen(false);
  }

  // =====================================
  // ĐÓNG MENU BẰNG PHÍM ESCAPE
  // =====================================

  function handleMenuKeyDown(event) {
    if (event.key === 'Escape' && menuOpen) {
      closeMenu();
      menuButtonRef.current?.focus();
    }
  }

  // =====================================
  // XỬ LÝ KHI BẤM MENU
  // =====================================

  function handleNavigation(event, sectionId) {
    // Cho phép mở liên kết trong tab mới.

    if (
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    event.preventDefault();

    closeMenu();

    // Đánh dấu mục vừa chọn.

    setActiveSection(sectionId);

    // Tránh Scroll Spy thay đổi menu
    // trong lúc đang cuộn mượt.

    scrollLockRef.current =
      Date.now() + 1500;

    const targetHash = `#${sectionId}`;

    // Đang ở Landing Page.

    if (location.pathname === '/') {
      if (location.hash !== targetHash) {
        navigate(`/${targetHash}`, {
          preventScrollReset: true,
        });
      } else {
        requestAnimationFrame(() => {
          scrollToSection(sectionId);
        });
      }

      return;
    }

    // Đang ở trang chi tiết hoặc trang khác.

    navigate(`/${targetHash}`);
  }

  // =====================================
  // ĐỒNG BỘ ACTIVE MENU VỚI URL
  // =====================================

  useEffect(() => {
    setActiveSection(
      getActiveSection(
        location.pathname,
        location.hash
      )
    );

    setMenuOpen(false);
  }, [
    location.pathname,
    location.hash,
  ]);

  // =====================================
  // XỬ LÝ HASH URL
  // =====================================

  useEffect(() => {
    if (location.pathname !== '/') {
      return;
    }

    const sectionId =
      location.hash.slice(1) || 'home';

    let frameId;
    let attempts = 0;

    const maxAttempts = 180;

    scrollLockRef.current =
      Date.now() + 1500;

    function tryScroll() {
      const success =
        scrollToSection(sectionId);

      if (success) {
        scrollLockRef.current =
          Date.now() + 1500;

        return;
      }

      attempts += 1;

      if (attempts < maxAttempts) {
        frameId =
          requestAnimationFrame(tryScroll);
      }
    }

    frameId =
      requestAnimationFrame(tryScroll);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [
    location.pathname,
    location.hash,
    location.key,
  ]);

  // =====================================
  // SCROLL SPY
  // TỰ ĐỘNG ĐÁNH DẤU MENU KHI CUỘN
  // =====================================

  useEffect(() => {
    if (location.pathname !== '/') {
      return;
    }

    let frameId = null;

    function updateActiveSection() {
      frameId = null;

      // Không đổi trạng thái khi người dùng
      // vừa bấm vào một menu.

      if (
        Date.now() < scrollLockRef.current
      ) {
        return;
      }

      const headerHeight =
        headerRef.current
          ?.getBoundingClientRect().height || 100;

      const offset = headerHeight + 80;

      let currentSection = 'home';

      const sectionIds = [
        ...navigation.map(item => item.id),
        'contact',
      ];

      for (const sectionId of sectionIds) {
        const section =
          document.getElementById(sectionId);

        if (!section) {
          continue;
        }

        const rect =
          section.getBoundingClientRect();

        if (rect.top <= offset) {
          currentSection = sectionId;
        }
      }

      setActiveSection(previous =>
        previous === currentSection
          ? previous
          : currentSection
      );
    }

    function handleScroll() {
      if (frameId !== null) {
        return;
      }

      frameId = requestAnimationFrame(
        updateActiveSection
      );
    }

    window.addEventListener(
      'scroll',
      handleScroll,
      { passive: true }
    );

    window.addEventListener(
      'resize',
      handleScroll
    );

    handleScroll();

    return () => {
      window.removeEventListener(
        'scroll',
        handleScroll
      );

      window.removeEventListener(
        'resize',
        handleScroll
      );

      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }
    };
  }, [location.pathname]);

  // =====================================
  // GIAO DIỆN HEADER
  // =====================================

  return (
    <header
      ref={headerRef}
      className="site-header"
    >

      {/* THANH THÔNG TIN PHÍA TRÊN */}

      <div className="header-top">

        <div className="container header-top__inner">

          <span>
            CPTECH CO., LTD · Hà Nội
          </span>

          <a
            href={`tel:${String(hotline).replace(
              /[^\d+]/g,
              ''
            )}`}
          >
            Hotline: {hotline}
          </a>

        </div>

      </div>

      {/* HEADER CHÍNH */}

      <div className="container site-header__inner">

        {/* LOGO */}

        <BrandMark
          onNavigate={handleNavigation}
        />

        {/* MENU DESKTOP */}

        <nav
          className="desktop-nav"
          aria-label="Điều hướng chính"
        >

          {navigation.map(item => (
            <NavigationItem
              key={item.id}
              item={item}
              activeSection={activeSection}
              onNavigate={handleNavigation}
            />
          ))}

        </nav>

        {/* NÚT LIÊN HỆ DESKTOP */}

        <Link
          className={`header-contact${
            activeSection === 'contact'
              ? ' is-active'
              : ''
          }`}
          to="/#contact"
          aria-current={
            activeSection === 'contact'
              ? 'location'
              : undefined
          }
          onClick={event =>
            handleNavigation(
              event,
              'contact'
            )
          }
        >

          <span>Liên hệ</span>

          <ArrowUpRight
            size={16}
            aria-hidden="true"
          />

        </Link>

        {/* NÚT MỞ MENU MOBILE */}

        <button
          ref={menuButtonRef}
          className="menu-toggle"
          type="button"
          aria-label={
            menuOpen
              ? 'Đóng menu'
              : 'Mở menu'
          }
          aria-controls="mobile-navigation"
          aria-expanded={menuOpen}
          onClick={() =>
            setMenuOpen(isOpen => !isOpen)
          }
          onKeyDown={handleMenuKeyDown}
        >

          {menuOpen ? (
            <X
              size={21}
              aria-hidden="true"
            />
          ) : (
            <Menu
              size={21}
              aria-hidden="true"
            />
          )}

        </button>

        {/* MENU MOBILE */}

        <nav
          className="mobile-nav"
          id="mobile-navigation"
          aria-label="Điều hướng di động"
          hidden={!menuOpen}
          onKeyDown={handleMenuKeyDown}
        >

          {navigation.map(item => (
            <NavigationItem
              key={item.id}
              item={item}
              activeSection={activeSection}
              onNavigate={handleNavigation}
            />
          ))}

          {/* LIÊN HỆ MOBILE */}

          <Link
            className={`mobile-nav__contact${
              activeSection === 'contact'
                ? ' is-active'
                : ''
            }`}
            to="/#contact"
            aria-current={
              activeSection === 'contact'
                ? 'location'
                : undefined
            }
            onClick={event =>
              handleNavigation(
                event,
                'contact'
              )
            }
          >

            Liên hệ Cường Phát

            <ArrowUpRight
              size={16}
              aria-hidden="true"
            />

          </Link>

        </nav>

      </div>

    </header>
  );
}
