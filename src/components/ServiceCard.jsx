import { Link } from 'react-router-dom';

import {
  ArrowRight,
  ImageOff,
} from 'lucide-react';

import '../styles/services.css';

export default function ServiceCard({ service }) {
  if (!service) return null;

  return (
    <article className="cp-service-card">

      <Link
        to={`/dich-vu/${service.slug}`}
        className="cp-service-card-image"
        aria-label={service.title}
      >
        {service.thumbnail_url ? (
          <img
            src={service.thumbnail_url}
            alt={service.title}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="cp-service-card-placeholder">
            <ImageOff size={42} />
            <span>Chưa có hình ảnh</span>
          </div>
        )}
      </Link>

      <div className="cp-service-card-body">

        {service.category?.is_active && (
          <span className="cp-service-card-category">
            {service.category.name}
          </span>
        )}

        <h3 className="cp-service-card-title">
          <Link to={`/dich-vu/${service.slug}`}>
            {service.title}
          </Link>
        </h3>

        {service.excerpt && (
          <p className="cp-service-card-description">
            {service.excerpt}
          </p>
        )}

        <Link
          to={`/dich-vu/${service.slug}`}
          className="cp-service-card-link"
        >
          Xem chi tiết
          <ArrowRight size={17} />
        </Link>

      </div>

    </article>
  );
}