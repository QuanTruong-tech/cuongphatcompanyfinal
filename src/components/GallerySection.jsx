
import {
  useRef,
  useState,
  useEffect,
} from 'react';

import {
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import {
  getActiveGalleryImages,
} from '../lib/gallery';

import usePublicContent
  from '../hooks/usePublicContent';

import ContentCarousel
  from './ContentCarousel';

import {
  ContentImage,
  ContentState,
  ReferenceNote,
} from './LandingContentCommon';


// =====================================
// LIGHTBOX
// =====================================

function GalleryLightbox({
  items,
  selectedId,
  onSelect,
  onClose,
}) {
  const dialogRef = useRef(null);

  const index = items.findIndex(
    item => item.id === selectedId
  );

  const item = items[index];

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  useEffect(() => {
    if (!item) {
      onClose();
    }
  }, [item, onClose]);

  if (!item) return null;

  // =====================================
  // CHUYỂN ẢNH
  // =====================================

  function changeImage(offset) {
    const newIndex =
      (index + offset + items.length) %
      items.length;

    onSelect(items[newIndex].id);
  }

  return (
    <dialog
      ref={dialogRef}
      className="cp-lp-lightbox"
      aria-label="Xem hình ảnh"
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
      onClick={event => {
        if (
          event.target === event.currentTarget
        ) {
          onClose();
        }
      }}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          changeImage(-1);
        }

        if (event.key === 'ArrowRight') {
          event.preventDefault();
          changeImage(1);
        }
      }}
    >

      <div className="cp-lp-lightbox-body">

        <div className="cp-lp-lightbox-top">

          <p>
            {index + 1} / {items.length}
          </p>

          <button
            type="button"
            aria-label="Đóng hình ảnh"
            onClick={onClose}
            autoFocus
          >
            <X size={24} />
          </button>

        </div>

        <div className="cp-lp-lightbox-image">
          <ContentImage
            src={item.image_url}
            alt={
              item.image_alt ||
              item.title
            }
            loading="eager"
          />
        </div>

        <div
          className="cp-lp-lightbox-caption"
        >
          <h3>{item.title}</h3>

          <ReferenceNote item={item} />

          {item.description && (
            <p>{item.description}</p>
          )}
        </div>

        {items.length > 1 && (
          <div
            className="cp-lp-lightbox-nav"
          >

            <button
              type="button"
              aria-label="Ảnh trước"
              onClick={() => changeImage(-1)}
            >
              <ChevronLeft size={24} />
            </button>

            <button
              type="button"
              aria-label="Ảnh tiếp theo"
              onClick={() => changeImage(1)}
            >
              <ChevronRight size={24} />
            </button>

          </div>
        )}

      </div>

    </dialog>
  );
}

// =====================================
// GALLERY SECTION
// =====================================

export default function GallerySection() {
  const state = usePublicContent(
    getActiveGalleryImages,
    []
  );

  const [selected, setSelected] =
    useState(null);

  const triggerRef = useRef(null);

  function closeLightbox() {
    setSelected(null);

    requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }

  return (
    <section
      id="gallery"
      className="cp-lp-section cp-lp-section--soft"
      aria-labelledby="cp-gallery-title"
    >
      <div className="container">

        <div className="cp-lp-heading">
          <div>

            <span className="cp-lp-eyebrow">
              HÌNH ẢNH DỊCH VỤ
            </span>

            <h2 id="cp-gallery-title">
              Hình ảnh hoạt động vệ sinh
            </h2>

          </div>
        </div>

        <ContentState
          state={state}
          emptyText="Hình ảnh đang được cập nhật."
        >

          <ContentCarousel
            variant="gallery"
            items={state.data}
            label="Hình ảnh dịch vụ"
            renderItem={item => (

              <figure
                className="cp-lp-card cp-lp-gallery-card"
              >

                <button
                  type="button"
                  className="cp-lp-gallery-image"
                  aria-label={
                    `Xem ảnh lớn: ${item.title}`
                  }
                  onClick={event => {
                    triggerRef.current =
                      event.currentTarget;

                    setSelected(item.id);
                  }}
                >

                  <ContentImage
                    src={item.image_url}
                    alt={
                      item.image_alt ||
                      item.title
                    }
                  />

                  <span
                    className="cp-lp-zoom"
                  >
                    <Maximize2 size={19} />
                  </span>

                </button>

                <figcaption>
                  <h3>{item.title}</h3>

                  <ReferenceNote item={item} />

                  {item.category && (
                    <small>
                      {item.category}
                    </small>
                  )}
                </figcaption>

              </figure>

            )}
          />

        </ContentState>

      </div>

      {selected && (
        <GalleryLightbox
          items={state.data}
          selectedId={selected}
          onSelect={setSelected}
          onClose={closeLightbox}
        />
      )}

    </section>
  );
}
