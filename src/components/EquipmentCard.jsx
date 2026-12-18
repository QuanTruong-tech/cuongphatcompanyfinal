
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

import {
  ContentImage,
  ReferenceNote,
} from './LandingContentCommon';

export default function EquipmentCard({ item }) {
  const detailUrl =
    `/thiet-bi/${encodeURIComponent(item.slug)}`;

  return (
    <article
      className="cp-lp-card cp-lp-equipment-card"
    >

      <div className="cp-lp-card-image">
        <ContentImage
          src={item.image_url}
          alt={item.image_alt || item.name}
        />
      </div>

      <div className="cp-lp-card-body">

        {item.category && (
          <span className="cp-lp-category">
            {item.category}
          </span>
        )}

        <h3>
          <Link to={detailUrl}>
            {item.name}
          </Link>
        </h3>

        <ReferenceNote item={item} />

        {item.summary && (
          <p>{item.summary}</p>
        )}

        {item.brand && (
          <small>
            Thương hiệu: {item.brand}
          </small>
        )}

        <Link
          to={detailUrl}
          className="cp-lp-detail-link"
          aria-label={`Xem chi tiết ${item.name}`}
        >
          Xem chi tiết
          <ArrowRight size={17} />
        </Link>

      </div>

    </article>
  );
}
