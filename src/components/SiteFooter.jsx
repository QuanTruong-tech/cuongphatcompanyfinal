import { Link } from 'react-router-dom';

import {
  Phone,
  Mail,
  MapPin,
  Globe,
  Clock,
  ArrowUpRight,
  ArrowUp,
  MessageCircle,
} from 'lucide-react';

import { publicCompany }
  from '../config/public-company.js';

import { useSiteSettings }
  from '../contexts/SiteSettingsContext';

import {
  getCompanyContact,
  policyLinks,
} from '../lib/companyContact';

import FloatingContact from './FloatingContact';

import '../styles/contact-footer.css';

// ======================================
// FOOTER NAVIGATION
// ======================================

const exploreLinks = [
  { label: 'Giới thiệu công ty', href: '/#about' },
  { label: 'Dịch vụ vệ sinh', href: '/dich-vu' },
  { label: 'Thiết bị vệ sinh', href: '/thiet-bi' },
  { label: 'Quy trình làm việc', href: '/#process' },
  { label: 'Hình ảnh hoạt động', href: '/#gallery' },
  { label: 'Tin tức', href: '/tin-tuc' },
];

const supportLinks = [
  { label: 'Liên hệ tư vấn', href: '/#contact' },
  { label: 'Câu hỏi thường gặp', href: '/#faq' },
];

// ======================================
// COMPONENT NHÓM LIÊN KẾT
// ======================================

function FooterLinkGroup({ title, links }) {
  return (
    <nav aria-label={title}>
      <h2>{title}</h2>

      <ul className="cp-footer-links">
        {links.map(item => (
          <li key={item.href}>
            <Link to={item.href}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// ======================================
// MAIN FOOTER
// ======================================

export default function SiteFooter() {
  const { settings } = useSiteSettings();

  const contact = getCompanyContact(settings);

  const year = new Date().getFullYear();

  return (
    <>
      <footer className="cp-footer-v2">

        <div className="container">

          {/* CTA PHÍA TRÊN FOOTER */}

          <div className="cp-footer-top">

            <div>
              <h2>
                Bạn đang cần dịch vụ vệ sinh?
              </h2>

              <p>
                Liên hệ Cường Phát để được
                tư vấn theo nhu cầu thực tế.
              </p>
            </div>

            {contact.hotlineHref ? (
              <a
                href={contact.hotlineHref}
                className="cp-footer-call"
              >
                <Phone size={20} />
                {contact.hotline}
                <ArrowUpRight size={18} />
              </a>
            ) : (
              <Link
                to="/#contact"
                className="cp-footer-call"
              >
                Liên hệ tư vấn
                <ArrowUpRight size={18} />
              </Link>
            )}

          </div>

          {/* NỘI DUNG FOOTER */}

          <div className="cp-footer-grid">

            {/* CỘT 1: THÔNG TIN CÔNG TY */}

            <div className="cp-footer-company">

              <Link
                className="cp-footer-brand"
                to="/#home"
                aria-label="Về trang chủ"
              >

                {contact.logoUrl ? (
                  <img
                    src={contact.logoUrl}
                    alt={`Logo ${contact.brandName}`}
                    width="56"
                    height="56"
                  />
                ) : (
                  <span className="cp-footer-logo">
                    CP
                  </span>
                )}

                <div>
                  <strong>
                    {contact.brandName.toUpperCase()}
                  </strong>

                  <small>{contact.slogan}</small>
                </div>

              </Link>

              <p className="cp-footer-legal">
  {contact.legalName}
</p>

{contact.footerDescription && (
  <p className="cp-footer-description">
    {contact.footerDescription}
  </p>
)}

{contact.taxCode && (
  <p>
    Mã số thuế: {contact.taxCode}
  </p>
)}

    <ul className="cp-footer-info">

  {/* ĐIỆN THOẠI */}

  {contact.hotlineHref && (
    <li>
      <Phone size={18} />

      <a href={contact.hotlineHref}>
        {contact.hotline}
      </a>
    </li>
  )}

  {/* EMAIL */}

  {contact.email && (
    <li>
      <Mail size={18} />

      <a href={contact.emailHref}>
        {contact.email}
      </a>
    </li>
  )}

  {/* ĐỊA CHỈ CÔNG TY */}

  {contact.address && (
    <li>
      <MapPin size={18} />

      <span>
        {contact.address}
      </span>
    </li>
  )}

  {/* KHU VỰC PHỤC VỤ */}

  <li>
    <MapPin size={18} />

    <span>
      Khu vực phục vụ: {contact.serviceArea}
    </span>
  </li>

  {/* GIỜ LÀM VIỆC */}

  {contact.workingHours && (
    <li>
      <Clock size={18} />

      <span>
        {contact.workingHours}
      </span>
    </li>
  )}

  {/* WEBSITE */}

  {contact.websiteUrl && (
    <li>
      <Globe size={18} />

      <a href={contact.websiteUrl}>
        {contact.websiteDisplay}
      </a>
    </li>
  )}

</ul>

              {/* MẠNG XÃ HỘI */}

              {(contact.facebookUrl ||
                contact.zaloUrl) && (

                <div className="cp-footer-social">

                  {contact.facebookUrl && (
                    <a
                      href={contact.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook Cường Phát"
                    >
                      <strong className="cp-facebook-symbol">
  f
</strong>
                    </a>
                  )}

                  {contact.zaloUrl && (
                    <a
                      href={contact.zaloUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Zalo Cường Phát"
                    >
                      <MessageCircle size={19} />
                    </a>
                  )}

                </div>
              )}

            </div>

            {/* CỘT 2: KHÁM PHÁ */}

            <FooterLinkGroup
              title="Khám phá"
              links={exploreLinks}
            />

            {/* CỘT 3: CHÍNH SÁCH */}

            <FooterLinkGroup
              title="Chính sách"
              links={policyLinks}
            />

            {/* CỘT 4: HỖ TRỢ */}

            <div>

              <FooterLinkGroup
                title="Hỗ trợ khách hàng"
                links={supportLinks}
              />

              {contact.zaloUrl && (
                <a
                  className="cp-footer-support"
                  href={contact.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Chat qua Zalo
                  <ArrowUpRight size={16} />
                </a>
              )}

              {contact.hotlineHref && (
                <a
                  className="cp-footer-support"
                  href={contact.hotlineHref}
                >
                  Gọi tư vấn
                  <ArrowUpRight size={16} />
                </a>
              )}

            </div>

          </div>

          {/* BOTTOM FOOTER */}

          <div className="cp-footer-bottom">

            <span>
              © {year} {publicCompany.shortName}.
              All rights reserved.
            </span>

            <button
              type="button"
              className="cp-footer-backtop"
              onClick={() =>
                window.scrollTo({
                  top: 0,
                  behavior: window.matchMedia(
                    '(prefers-reduced-motion: reduce)'
                  ).matches
                    ? 'auto'
                    : 'smooth',
                })
              }
            >
              Về đầu trang
              <ArrowUp size={16} />
            </button>

          </div>

        </div>

      </footer>

      <FloatingContact />
    </>
  );
}