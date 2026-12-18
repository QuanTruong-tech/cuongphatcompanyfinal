
import {
  ClipboardCheck,
  Building,
  Check,
  Sparkles,
  Phone,
  FileText,
  Users,
  Shield,
  Clock,
  Wrench,
} from 'lucide-react';

import {
  getActiveProcessSteps,
} from '../lib/process';

import usePublicContent
  from '../hooks/usePublicContent';

import {
  ContentState,
  ContentImage,
  ReferenceNote,
} from './LandingContentCommon';

// =====================================
// DANH SÁCH ICON ĐƯỢC HỖ TRỢ
// =====================================

const processIcons = {
  ClipboardCheck,
  Building,
  Check,
  Sparkles,
  Phone,
  FileText,
  Users,
  Shield,
  Clock,
  Wrench,
};

export default function ProcessSection() {
  const state = usePublicContent(
    getActiveProcessSteps,
    []
  );

  return (
    <section
      id="process"
      className="cp-lp-section cp-lp-process"
      aria-labelledby="cp-process-title"
    >
      <div className="container">

        <div className="cp-lp-heading">
          <div>

            <span className="cp-lp-eyebrow">
              QUY TRÌNH DỊCH VỤ
            </span>

            <h2 id="cp-process-title">
              Các bước triển khai dịch vụ
            </h2>

          </div>
        </div>

        <ContentState
          state={state}
          emptyText="Quy trình dịch vụ đang được cập nhật."
        >

          <ol className="cp-lp-steps">

            {state.data.map((step, index) => {
              const Icon =
                processIcons[step.icon_name] ||
                ClipboardCheck;

              return (
                <li
                  className="cp-lp-step"
                  key={step.id}
                >

                  <div
                    className="cp-lp-step-top"
                  >

                    <span
                      className="cp-lp-step-icon"
                    >
                      <Icon
                        size={24}
                        aria-hidden="true"
                      />
                    </span>

                    <span
                      className="cp-lp-step-number"
                    >
                      {String(index + 1)
                        .padStart(2, '0')}
                    </span>

                  </div>

                  <h3>{step.title}</h3>

                  <ReferenceNote item={step} />

                  <p>{step.description}</p>

                  {step.image_url && (
                    <div
                      className="cp-lp-step-image"
                    >
                      <ContentImage
                        src={step.image_url}
                        alt={
                          step.image_alt ||
                          step.title
                        }
                      />
                    </div>
                  )}

                </li>
              );
            })}

          </ol>

        </ContentState>

      </div>
    </section>
  );
}
