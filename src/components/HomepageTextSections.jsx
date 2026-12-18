import {
  Sparkles,
  Shield,
  Brush,
  Check,
  Clock,
  Users,
  ClipboardCheck,
} from 'lucide-react';

import {
  getPublicBenefits,
  getPublicFaqs,
} from '../lib/homepageContent';

import usePublicContent
  from '../hooks/usePublicContent';

import SectionHeading
  from './SectionHeading';

import {
  ContentState,
} from './LandingContentCommon';

import '../styles/homepage-text.css';

// ======================================
// DANH SÁCH ICON
// ======================================

const benefitIcons = {
  Sparkles,
  Shield,
  Brush,
  Check,
  Clock,
  Users,
  ClipboardCheck,
};

// ======================================
// GIÁ TRỊ DỊCH VỤ
// ======================================

export function BenefitsSection() {
  const state = usePublicContent(
    getPublicBenefits
  );

  const header = state.data?.header;

  const items = state.data?.items || [];

  // Không hiển thị khu vực trống

  if (
    !state.loading &&
    !state.error &&
    items.length === 0
  ) {
    return null;
  }

  return (
    <section
      id="benefits"
      className="benefits-section section-pad"
      aria-label="Giá trị dịch vụ"
    >

      <div className="container">

        <ContentState state={state}>

          {header && (
            <SectionHeading
              id="benefits-title"
              eyebrow={header.eyebrow}
              title={header.title}
              description={header.description}
            />
          )}

          <div className="benefits-grid">

            {items.map(item => {
              const Icon =
                benefitIcons[item.icon_name] ||
                Sparkles;

              return (
                <article
                  className="benefit-card"
                  key={item.id}
                >

                  <span className="benefit-card__icon">

                    <Icon
                      size={26}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />

                  </span>

                  <h3>
                    {item.title}
                  </h3>

                  <p>
                    {item.description}
                  </p>

                </article>
              );
            })}

          </div>

        </ContentState>

      </div>

    </section>
  );
}

// ======================================
// CÂU HỎI THƯỜNG GẶP
// ======================================

export function FAQSection() {
  const state = usePublicContent(
    getPublicFaqs
  );

  const header = state.data?.header;

  const items = state.data?.items || [];

  if (
    !state.loading &&
    !state.error &&
    items.length === 0
  ) {
    return null;
  }

  return (
    <section
      id="faq"
      className="faq-section section-pad"
      aria-label="Câu hỏi thường gặp"
    >

      <div className="container">

        <ContentState state={state}>

          {header && (
            <SectionHeading
              id="faq-title"
              eyebrow={header.eyebrow}
              title={header.title}
              description={header.description}
            />
          )}

          <div className="faq-list">

            {items.map(item => (
              <details
                key={item.id}
                className="faq-item"
                name="homepage-faq"
              >

                <summary>

                  <span>
                    {item.question}
                  </span>

                  <span
                    className="faq-item__icon"
                    aria-hidden="true"
                  >
                    +
                  </span>

                </summary>

                <p>
                  {item.answer}
                </p>

              </details>
            ))}

          </div>

        </ContentState>

      </div>

    </section>
  );
}