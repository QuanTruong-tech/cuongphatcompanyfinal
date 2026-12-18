import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

import ServiceCard from './ServiceCard';

export default function RelatedServices({
  services = [],
  currentServiceId,
}) {
  const relatedServices = services
    .filter(service =>
      service.id !== currentServiceId &&
      service.status === 'published' &&
      (
        !service.category_id ||
        service.category?.is_active === true
      )
    )
    .slice(0, 3);

  if (relatedServices.length === 0) {
    return null;
  }

  return (
    <section className="cp-related-services">

      <div className="cp-related-heading">

        <div>
          <p className="cp-services-eyebrow">
            KHÁM PHÁ THÊM
          </p>

          <h2>Dịch vụ liên quan</h2>
        </div>

        <Link
          to="/dich-vu"
          className="cp-service-card-link"
        >
          Xem tất cả dịch vụ

          <ArrowRight size={18} />
        </Link>

      </div>

      <div className="cp-services-grid">

        {relatedServices.map(service => (
          <ServiceCard
            key={service.id}
            service={service}
          />
        ))}

      </div>

    </section>
  );
}