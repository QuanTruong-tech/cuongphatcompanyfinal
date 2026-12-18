
import {
  useEffect,
  useRef,
  useState,
  useCallback,
} from 'react';

import {
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import '../styles/landing-content.css';

const AUTO_PLAY_DELAY = 5000;

export default function ContentCarousel({
  items,
  renderItem,
  variant = 'equipment',
  label,
}) {
  const viewportRef = useRef(null);

  const [stops, setStops] = useState([0]);
  const [page, setPage] = useState(0);

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);

  const [autoPlay, setAutoPlay] = useState(
    () =>
      !window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches
  );

  // =====================================
  // TÍNH TOÁN VỊ TRÍ CHUYỂN NHÓM
  // =====================================

  const measure = useCallback(() => {
    const node = viewportRef.current;

    if (!node) return;

    const children = Array.from(node.children);

    const itemsPerPage = Math.max(
      1,
      Number(
        getComputedStyle(node)
          .getPropertyValue('--cp-per-view')
      ) || 1
    );

    const maxScroll = Math.max(
      0,
      node.scrollWidth - node.clientWidth
    );

    const firstOffset =
      children[0]?.offsetLeft ?? 0;

    const positions = [];

    for (
      let i = 0;
      i < children.length;
      i += itemsPerPage
    ) {
      const position = Math.max(
        0,
        Math.min(
          maxScroll,
          children[i].offsetLeft - firstOffset
        )
      );

      if (
        positions.length === 0 ||
        Math.abs(
          position -
          positions[positions.length - 1]
        ) > 1
      ) {
        positions.push(position);
      }
    }

    if (positions.length === 0) {
      positions.push(0);
    }

    setStops(previous => {
      const unchanged =
        previous.length === positions.length &&
        previous.every(
          (value, index) =>
            Math.abs(
              value - positions[index]
            ) < 1
        );

      return unchanged ? previous : positions;
    });

    let nearest = 0;

    positions.forEach((position, index) => {
      if (
        Math.abs(position - node.scrollLeft) <
        Math.abs(
          positions[nearest] - node.scrollLeft
        )
      ) {
        nearest = index;
      }
    });

    setPage(nearest);
  }, []);

  // =====================================
  // RESPONSIVE
  // =====================================

  useEffect(() => {
    const node = viewportRef.current;

    if (!node) return;

    measure();

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(measure)
        : null;

    observer?.observe(node);

    window.addEventListener('resize', measure);

    return () => {
      observer?.disconnect();

      window.removeEventListener(
        'resize',
        measure
      );
    };
  }, [items, measure]);

  // =====================================
  // CHỈ TỰ CHUYỂN KHI CAROUSEL ĐANG HIỆN
  // =====================================

  useEffect(() => {
    const node = viewportRef.current;

    if (!node) return;

    if (
      typeof IntersectionObserver === 'undefined'
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      {
        threshold: 0.2,
      }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  // =====================================
  // HỖ TRỢ REDUCED MOTION
  // =====================================

  useEffect(() => {
    const media = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    function handleChange(event) {
      if (event.matches) {
        setAutoPlay(false);
      }
    }

    media.addEventListener?.(
      'change',
      handleChange
    );

    return () => {
      media.removeEventListener?.(
        'change',
        handleChange
      );
    };
  }, []);

  // =====================================
  // CHUYỂN NHÓM
  // =====================================

  const goToPage = useCallback(
    (index, manual = true) => {
      const node = viewportRef.current;

      if (!node || stops.length <= 1) {
        return;
      }

      if (manual) {
        setAutoPlay(false);
      }

      const nextIndex =
        (index + stops.length) % stops.length;

      const reducedMotion =
        window.matchMedia(
          '(prefers-reduced-motion: reduce)'
        ).matches;

      node.scrollTo({
        left: stops[nextIndex],
        behavior: reducedMotion
          ? 'auto'
          : 'smooth',
      });

      setPage(nextIndex);
    },
    [stops]
  );

  // =====================================
  // AUTO PLAY
  // =====================================

  useEffect(() => {
    if (
      !autoPlay ||
      hovered ||
      focused ||
      !visible ||
      stops.length <= 1
    ) {
      return;
    }

    let timer;

    function schedule() {
      window.clearTimeout(timer);

      if (!document.hidden) {
        timer = window.setTimeout(() => {
          goToPage(page + 1, false);
        }, AUTO_PLAY_DELAY);
      }
    }

    schedule();

    document.addEventListener(
      'visibilitychange',
      schedule
    );

    return () => {
      window.clearTimeout(timer);

      document.removeEventListener(
        'visibilitychange',
        schedule
      );
    };
  }, [
    autoPlay,
    hovered,
    focused,
    visible,
    stops.length,
    page,
    goToPage,
  ]);

  // =====================================
  // ĐỒNG BỘ KHI VUỐT CAROUSEL
  // =====================================

  function handleScroll() {
    const node = viewportRef.current;

    if (!node) return;

    let nearest = 0;

    stops.forEach((position, index) => {
      if (
        Math.abs(position - node.scrollLeft) <
        Math.abs(
          stops[nearest] - node.scrollLeft
        )
      ) {
        nearest = index;
      }
    });

    setPage(nearest);
  }

  // =====================================
  // GIAO DIỆN
  // =====================================

  return (
    <div
      className={
        `cp-lp-carousel cp-lp-carousel--${variant}`
      }
      role="region"
      aria-label={label}
      aria-roledescription="carousel"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget
          )
        ) {
          setFocused(false);
        }
      }}
    >
      <div
        className="cp-lp-track"
        ref={viewportRef}
        onScroll={handleScroll}
        onPointerDown={() => setAutoPlay(false)}
        onWheel={event => {
          if (
            Math.abs(event.deltaX) > 0 ||
            event.shiftKey
          ) {
            setAutoPlay(false);
          }
        }}
      >
        {items.map((item, index) => (
          <div
            className="cp-lp-slide"
            key={item.id}
          >
            {renderItem(item, index)}
          </div>
        ))}
      </div>

      {stops.length > 1 && (
        <div className="cp-lp-controls">

          <div className="cp-lp-nav">

            <button
              type="button"
              aria-label="Nhóm trước"
              onClick={() => goToPage(page - 1)}
            >
              <ChevronLeft size={22} />
            </button>

            <div className="cp-lp-dots">
              {stops.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  className={
                    page === index
                      ? 'is-current'
                      : ''
                  }
                  aria-label={
                    `Xem nhóm ${index + 1}`
                  }
                  aria-current={
                    page === index
                      ? 'true'
                      : undefined
                  }
                  onClick={() =>
                    goToPage(index)
                  }
                />
              ))}
            </div>

            <button
              type="button"
              aria-label="Nhóm tiếp theo"
              onClick={() => goToPage(page + 1)}
            >
              <ChevronRight size={22} />
            </button>

          </div>

          <label className="cp-lp-auto">
            <input
              type="checkbox"
              checked={autoPlay}
              onChange={event =>
                setAutoPlay(
                  event.target.checked
                )
              }
            />

            Tự động chuyển
          </label>

          <span
            className="cp-lp-page-count"
            aria-live={
              autoPlay ? 'off' : 'polite'
            }
          >
            {Math.min(page + 1, stops.length)}
            {' / '}
            {stops.length}
          </span>

        </div>
      )}
    </div>
  );
}
