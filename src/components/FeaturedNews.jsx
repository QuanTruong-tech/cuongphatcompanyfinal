
import {
  useEffect,
  useState,
} from 'react';

import { Link } from 'react-router-dom';

import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Newspaper,
  RefreshCw,
} from 'lucide-react';

import { getFeaturedPosts } from '../lib/posts';

import PostCard from './PostCard';

import '../styles/news.css';
import '../styles/featured-news.css';

// =====================================
// CẤU HÌNH CAROUSEL
// =====================================

const AUTO_PLAY_DELAY = 5000;
const MAX_FEATURED_POSTS = 30;

// =====================================
// SỐ BÀI VIẾT TRÊN MỖI THIẾT BỊ
// =====================================

function getItemsPerPage() {
  if (window.innerWidth < 640) {
    return 1;
  }

  if (window.innerWidth < 1024) {
    return 2;
  }

  return 3;
}

// =====================================
// FEATURED NEWS
// =====================================

export default function FeaturedNews() {

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [currentPage, setCurrentPage] =
    useState(0);

  const [itemsPerPage, setItemsPerPage] =
    useState(getItemsPerPage);

  const [isHovered, setIsHovered] =
    useState(false);

  const [isFocused, setIsFocused] =
    useState(false);

const [isPlaying] = useState(() =>
  !window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches
);

  const [reload, setReload] = useState(0);

  // =====================================
  // LẤY DỮ LIỆU TỪ SUPABASE
  // =====================================

  useEffect(() => {
    let ignore = false;

    async function loadFeaturedPosts() {

      setLoading(true);
      setError('');

      try {

        const data = await getFeaturedPosts(
          MAX_FEATURED_POSTS
        );

        if (!ignore) {
          setPosts(data ?? []);
          setCurrentPage(0);
        }

      } catch (err) {

        console.error(
          'Featured posts error:',
          err
        );

        if (!ignore) {
          setError('Không thể tải tin tức.');
        }

      } finally {

        if (!ignore) {
          setLoading(false);
        }

      }
    }

    loadFeaturedPosts();

    return () => {
      ignore = true;
    };

  }, [reload]);

  // =====================================
  // RESPONSIVE CAROUSEL
  // =====================================

  useEffect(() => {

    function handleResize() {

      const nextItemsPerPage =
        getItemsPerPage();

      setItemsPerPage(previous => {
        return previous === nextItemsPerPage
          ? previous
          : nextItemsPerPage;
      });

    }

    window.addEventListener(
      'resize',
      handleResize
    );

    return () => {
      window.removeEventListener(
        'resize',
        handleResize
      );
    };

  }, []);

  // =====================================
  // TÍNH TOÁN SỐ TRANG
  // =====================================

  const totalPages = Math.ceil(
    posts.length / itemsPerPage
  );

  const safePage = Math.min(
    currentPage,
    Math.max(0, totalPages - 1)
  );

  const startIndex =
    safePage * itemsPerPage;

  const visiblePosts = posts.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const canSlide = totalPages > 1;

  // =====================================
  // RESET KHI THAY ĐỔI KÍCH THƯỚC
  // =====================================

  useEffect(() => {
    setCurrentPage(0);
  }, [itemsPerPage]);

  // =====================================
  // CHUYỂN TRANG TIẾP THEO
  // =====================================

  function nextPage() {

    if (!canSlide) return;

    setCurrentPage(previous =>
      (previous + 1) % totalPages
    );

  }

  // =====================================
  // CHUYỂN TRANG TRƯỚC
  // =====================================

  function previousPage() {

    if (!canSlide) return;

    setCurrentPage(previous =>
      (previous - 1 + totalPages) %
      totalPages
    );

  }

  // =====================================
  // TỰ ĐỘNG CHUYỂN TRANG
  // =====================================

  useEffect(() => {

    if (
      loading ||
      error ||
      !isPlaying ||
      isHovered ||
      isFocused ||
      totalPages <= 1
    ) {
      return;
    }

    const timer = window.setInterval(() => {

      if (document.hidden) return;

      setCurrentPage(previous =>
        (previous + 1) % totalPages
      );

    }, AUTO_PLAY_DELAY);

    return () => {
      window.clearInterval(timer);
    };

  }, [
    loading,
    error,
    isPlaying,
    isHovered,
    isFocused,
    totalPages,
    currentPage,
  ]);

  // =====================================
  // GIAO DIỆN
  // =====================================

  return (
    <section
      className="cp-featured-news"
      id="featured-news"
      aria-labelledby="featured-news-heading"
    >

      <div className="cp-news-container">

        {/* TIÊU ĐỀ */}

        <div className="cp-news-section-heading">

          <div>

            <span className="cp-news-eyebrow">
              HOẠT ĐỘNG CƯỜNG PHÁT
            </span>

            <h2 id="featured-news-heading">
              Tin tức nổi bật
            </h2>

            <div className="cp-news-heading-line" />

            <p className="cp-featured-news-description">
              Cập nhật những hoạt động, kiến thức
              và giải pháp vệ sinh công nghiệp
              mới nhất từ Cường Phát.
            </p>

          </div>

          <Link
            to="/tin-tuc"
            className="cp-news-view-all"
          >
            Xem tất cả

            <ArrowRight size={18} />

          </Link>

        </div>

        {/* LOADING */}

        {loading ? (

          <div
            className="cp-featured-news-grid"
            role="status"
            aria-label="Đang tải tin tức"
          >

            {Array.from({
              length: itemsPerPage,
            }).map((_, index) => (

              <div
                key={index}
                className="cp-news-skeleton"
                aria-hidden="true"
              />

            ))}

          </div>

        ) : error ? (

          /* TRẠNG THÁI LỖI */

          <div
            className="cp-featured-news-empty"
            role="alert"
          >

            <Newspaper size={42} />

            <h3>Không thể tải tin tức</h3>

            <p>{error}</p>

            <button
              type="button"
              className="cp-featured-news-retry"
              onClick={() =>
                setReload(value => value + 1)
              }
            >
              <RefreshCw size={16} />
              Thử lại
            </button>

          </div>

        ) : posts.length === 0 ? (

          /* CHƯA CÓ TIN NỔI BẬT */

          <div className="cp-featured-news-empty">

            <Newspaper size={42} />

            <h3>Chưa có tin tức nổi bật</h3>

            <p>
              Những thông tin mới sẽ được
              cập nhật tại đây.
            </p>

          </div>

        ) : (

          /* CAROUSEL */

          <div
            className="cp-featured-news-carousel"
            role="region"
            aria-label="Carousel tin tức nổi bật"
            onMouseEnter={() =>
              setIsHovered(true)
            }
            onMouseLeave={() =>
              setIsHovered(false)
            }
            onFocusCapture={() =>
              setIsFocused(true)
            }
            onBlurCapture={event => {
              if (
                !event.currentTarget.contains(
                  event.relatedTarget
                )
              ) {
                setIsFocused(false);
              }
            }}
          >

            {/* DANH SÁCH BÀI VIẾT */}

            <div
              key={`${safePage}-${itemsPerPage}`}
              className="cp-featured-news-grid cp-featured-news-animate"
              aria-live={
                isPlaying &&
                !isHovered &&
                !isFocused &&
                canSlide
                  ? 'off'
                  : 'polite'
              }
            >

              {visiblePosts.map(post => (

                <PostCard
                  key={post.id}
                  post={post}
                />

              ))}

            </div>

            {/* ĐIỀU HƯỚNG CAROUSEL */}

            {canSlide && (

              <div className="cp-featured-news-controls">

                {/* NÚT QUAY LẠI */}

                <button
                  type="button"
                  className="cp-featured-news-arrow"
                  onClick={previousPage}
                  aria-label="Nhóm tin trước"
                >
                  <ChevronLeft size={23} />
                </button>

                {/* DẤU CHẤM */}

                <div className="cp-featured-news-dots">

                  {Array.from({
                    length: totalPages,
                  }).map((_, index) => (

                    <button
                      key={index}
                      type="button"
                      className={`cp-featured-news-dot ${
                        safePage === index
                          ? 'is-active'
                          : ''
                      }`}
                      aria-label={`Xem nhóm tin ${index + 1}`}
                      aria-current={
                        safePage === index
                          ? 'true'
                          : undefined
                      }
                      onClick={() =>
                        setCurrentPage(index)
                      }
                    />

                  ))}

                </div>

                {/* NÚT TIẾP THEO */}

                <button
                  type="button"
                  className="cp-featured-news-arrow"
                  onClick={nextPage}
                  aria-label="Nhóm tin tiếp theo"
                >
                  <ChevronRight size={23} />
                </button>

              </div>

            )}

            {canSlide && (
              <p className="cp-featured-news-counter">
                {safePage + 1} / {totalPages}
              </p>
            )}

          </div>

        )}

      </div>

    </section>
  );
}
