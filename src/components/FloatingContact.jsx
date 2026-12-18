import { useState } from 'react';
import { Link } from 'react-router-dom';

import {
  Phone,
  MessageCircle,
  ClipboardList,
  X,
} from 'lucide-react';

import { useSiteSettings }
  from '../contexts/SiteSettingsContext';

import { getCompanyContact }
  from '../lib/companyContact';

export default function FloatingContact() {
  const { settings } = useSiteSettings();

  const contact = getCompanyContact(settings);

  const [expanded, setExpanded] = useState(true);

  return (
    <>
      {/* DESKTOP */}

      <aside
        className="cp-floating-contact"
        aria-label="Liên hệ nhanh"
      >

        <div
          id="cp-floating-actions"
          className="cp-floating-actions"
          hidden={!expanded}
        >

          {contact.facebookUrl && (
            <a
              className="cp-floating-button cp-floating-facebook"
              href={contact.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Liên hệ Facebook"
              aria-label="Liên hệ Facebook"
            >
              <strong className="cp-facebook-symbol">
  f
</strong>
            </a>
          )}

          {contact.zaloUrl && (
            <a
              className="cp-floating-button cp-floating-zalo"
              href={contact.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Chat Zalo"
              aria-label="Chat Zalo"
            >
              <strong>Zalo</strong>
            </a>
          )}

          {contact.hotlineHref && (
            <a
              className="cp-floating-button cp-floating-phone"
              href={contact.hotlineHref}
              title="Gọi tư vấn"
              aria-label="Gọi tư vấn"
            >
              <Phone size={23} />
            </a>
          )}

          <Link
            className="cp-floating-button cp-floating-quote"
            to="/#contact"
            title="Yêu cầu tư vấn"
            aria-label="Yêu cầu tư vấn"
          >
            <ClipboardList size={23} />
          </Link>

        </div>

        <button
          type="button"
          className="cp-floating-button cp-floating-toggle"
          aria-expanded={expanded}
          aria-controls="cp-floating-actions"
          aria-label={
            expanded
              ? 'Thu gọn liên hệ nhanh'
              : 'Mở liên hệ nhanh'
          }
          onClick={() =>
            setExpanded(previous => !previous)
          }
        >
          {expanded
            ? <X size={23} />
            : <MessageCircle size={23} />}
        </button>

      </aside>

      {/* MOBILE */}

      <nav
        className="cp-mobile-contact"
        aria-label="Liên hệ nhanh trên điện thoại"
      >

        {contact.hotlineHref && (
          <a href={contact.hotlineHref}>
            <Phone size={21} />
            <span>Gọi ngay</span>
          </a>
        )}

        {contact.zaloUrl && (
          <a
            href={contact.zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={21} />
            <span>Chat Zalo</span>
          </a>
        )}

        <Link
          to="/#contact"
          className="cp-mobile-quote"
        >
          <ClipboardList size={21} />
          <span>Tư vấn</span>
        </Link>

      </nav>
    </>
  );
}