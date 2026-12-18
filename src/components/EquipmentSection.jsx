
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

import { getFeaturedEquipment } from '../lib/equipment';

import usePublicContent
  from '../hooks/usePublicContent';

import ContentCarousel
  from './ContentCarousel';

import EquipmentCard
  from './EquipmentCard';

import {
  ContentState,
} from './LandingContentCommon';

export default function EquipmentSection() {
  const state = usePublicContent(
    getFeaturedEquipment,
    []
  );

  return (
    <section
      id="equipment"
      className="cp-lp-section cp-lp-section--dark"
      aria-labelledby="cp-equipment-title"
    >
      <div className="container">

        <div className="cp-lp-heading">

          <div>
            <span className="cp-lp-eyebrow">
              THIẾT BỊ VỆ SINH
            </span>

            <h2 id="cp-equipment-title">
              Thiết bị vệ sinh công nghiệp
            </h2>
          </div>

          <Link
            to="/thiet-bi"
            className="cp-lp-link-button"
          >
            Xem tất cả
            <ArrowRight size={18} />
          </Link>

        </div>

        <ContentState
          state={state}
          emptyText="Thiết bị nổi bật đang được cập nhật."
        >
          <ContentCarousel
            items={state.data}
            variant="equipment"
            label="Thiết bị nổi bật"
            renderItem={item => (
              <EquipmentCard item={item} />
            )}
          />
        </ContentState>

      </div>
    </section>
  );
}
