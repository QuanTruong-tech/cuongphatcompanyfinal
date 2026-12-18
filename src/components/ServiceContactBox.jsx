import {
  Phone,
  MessageCircle,
  ArrowUpRight,
} from 'lucide-react';

import { Link } from 'react-router-dom';

import {
  useSiteSettings,
} from '../contexts/SiteSettingsContext';

function getSafeHttpsUrl(value) {
  try {
    const url = new URL(value);

    if (
      url.protocol === 'https:' &&
      !url.username &&
      !url.password
    ) {
      return url.href;
    }
  } catch {
    return null;
  }

  return null;
}

export default function ServiceContactBox() {
  const { settings } = useSiteSettings();

  const phone = settings?.phone || '';

  const phoneHref = phone.replace(/[^\d+]/g, '');

  const zaloUrl = getSafeHttpsUrl(
    settings?.zalo_url
  );

  const brandName =
    settings?.brand_name || 'Cường Phát';

  return (
    <aside className="cp-service-contact-box">

      <p className="cp-service-contact-label">
        HỖ TRỢ KHÁCH HÀNG
      </p>

      <h3>Bạn cần tư vấn?</h3>

      <p>
        Liên hệ {brandName} để được tư vấn
        giải pháp vệ sinh phù hợp và nhận báo giá.
      </p>

      {phoneHref && (
        <a
          href={`tel:${phoneHref}`}
          className="cp-service-contact-phone"
        >
          <Phone size={19} />

          <span>{phone}</span>
        </a>
      )}

      {zaloUrl && (
        <a
          href={zaloUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="cp-service-contact-zalo"
        >
          <MessageCircle size={19} />

          Liên hệ qua Zalo
        </a>
      )}

      <Link
        to="/#contact"
        className="cp-service-contact-link"
      >
        Gửi yêu cầu tư vấn

        <ArrowUpRight size={16} />
      </Link>

    </aside>
  );
}