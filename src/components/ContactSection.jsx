import {
  PhoneCall,
  Phone,
  Mail,
  MapPin,
  ArrowUpRight,
  MessageCircle,
  Building2,
} from 'lucide-react';

import { useSiteSettings }
  from '../contexts/SiteSettingsContext';

import { publicCompany }
  from '../config/public-company.js';

import { getCompanyContact }
  from '../lib/companyContact';

import '../styles/contact-footer.css';

// ======================================
// MAIN CONTACT SECTION
// ======================================

export default function ContactSection() {
  const { settings } = useSiteSettings();

  const contact = getCompanyContact(settings);

  return (
    <section
      id="contact"
      className="cp-contact-v2"
      aria-labelledby="cp-contact-title"
    >

      <div className="container">

        <div className="cp-contact-layout">

          {/* CỘT TRÁI */}

          <div className="cp-contact-intro">

            <span className="cp-contact-eyebrow">
              LIÊN HỆ CƯỜNG PHÁT
            </span>

            <h2 id="cp-contact-title">
              Giải pháp vệ sinh phù hợp
              với doanh nghiệp của bạn.
            </h2>

            <p>
              Chia sẻ với Cường Phát về không gian,
              nhu cầu và phạm vi vệ sinh để được
              tư vấn phương án phù hợp.
            </p>

            {contact.hotlineHref && (

              <div className="cp-contact-hotline">

                <span className="cp-contact-hotline-icon">
                  <PhoneCall
                    size={27}
                    aria-hidden="true"
                  />
                </span>

                <div>
                  <span>Hotline tư vấn</span>

                  <a href={contact.hotlineHref}>
                    {contact.hotline}
                  </a>
                </div>

              </div>
            )}

            <div className="cp-contact-buttons">

              {contact.hotlineHref && (
                <a
                  href={contact.hotlineHref}
                  className="cp-contact-btn cp-contact-btn-primary"
                >
                  <Phone size={19} />
                  Gọi tư vấn
                  <ArrowUpRight size={18} />
                </a>
              )}

              {contact.zaloUrl && (
                <a
                  href={contact.zaloUrl}
                  className="cp-contact-btn cp-contact-btn-outline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={19} />
                  Chat qua Zalo
                </a>
              )}

              {contact.facebookUrl && (
                <a
                  href={contact.facebookUrl}
                  className="cp-contact-btn cp-contact-btn-outline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Facebook
                  <ArrowUpRight size={18} />
                </a>
              )}

            </div>

          </div>

          {/* CỘT PHẢI */}

          <div className="cp-contact-information">

            <h3>
              Thông tin liên hệ
            </h3>

            <div className="cp-contact-info-item">

              <span className="cp-contact-info-icon">
                <Building2 size={22} />
              </span>

              <div>
                <small>Doanh nghiệp</small>

                <strong>
                  {publicCompany.legalName}
                </strong>
              </div>

            </div>

            {contact.hotlineHref && (
              <div className="cp-contact-info-item">

                <span className="cp-contact-info-icon">
                  <Phone size={22} />
                </span>

                <div>
                  <small>Điện thoại</small>

                  <a href={contact.hotlineHref}>
                    {contact.hotline}
                  </a>
                </div>

              </div>
            )}

            {contact.email && (
              <div className="cp-contact-info-item">

                <span className="cp-contact-info-icon">
                  <Mail size={22} />
                </span>

                <div>
                  <small>Email</small>

                  <a href={contact.emailHref}>
                    {contact.email}
                  </a>
                </div>

              </div>
            )}

            <div className="cp-contact-info-item">

              <span className="cp-contact-info-icon">
                <MapPin size={22} />
              </span>

              <div>
                <small>Khu vực phục vụ</small>

                <strong>
                  {contact.serviceArea}
                </strong>
              </div>

            </div>

          </div>

        </div>

      </div>

    </section>
  );
}