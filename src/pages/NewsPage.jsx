
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPublishedPosts } from '../lib/posts';
import PostCard from '../components/PostCard';
import PageSEO from '../components/PageSEO';
import '../styles/news.css';


const PAGE_SIZE = 9;

function normalizeText(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export default function NewsPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadPosts() {
      setLoading(true);
      setError('');

      try {
        const data = await getPublishedPosts();

        if (!ignore) {
          setPosts(data);
        }
      } catch (err) {
        console.error(err);

        if (!ignore) {
          setError('Không thể tải danh sách bài viết.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadPosts();

    return () => {
      ignore = true;
    };
  }, [retry]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const categories = [
    ...new Set(
      posts.map(post => post.category).filter(Boolean)
    ),
  ];

  const keyword = normalizeText(search.trim());

  const filteredPosts = posts.filter(post => {
    const matchesCategory =
      category === 'all' ||
      post.category === category;

    const matchesSearch = normalizeText(
      `${post.title || ''} ${post.excerpt || ''}`
    ).includes(keyword);

    return matchesCategory && matchesSearch;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPosts.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, totalPages);

  const visiblePosts = filteredPosts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  function changePage(nextPage) {
    setPage(nextPage);

    document
      .getElementById('news-results')
      ?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
  }

  return (
     <>
   

   <main className="cp-news-page">

      <PageSEO
        title="Tin tức vệ sinh công nghiệp | Cường Phát"
        description="Cập nhật tin tức, kiến thức và giải pháp vệ sinh công nghiệp từ Cường Phát."
        path="/tin-tuc"
      />

      <section className="cp-news-page-heading">
        <div className="cp-news-container">

          <nav
            className="cp-news-breadcrumb"
            aria-label="Đường dẫn"
          >
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <span>Tin tức</span>
          </nav>

          <h1>Tin tức & Hoạt động</h1>

          <p>
            Cập nhật thông tin, kiến thức và các giải pháp
            vệ sinh công nghiệp từ Cường Phát.
          </p>

        </div>
      </section>

      <section className="cp-news-container cp-news-content">

        <div className="cp-news-filter-bar">

          <input
            type="search"
            value={search}
            aria-label="Tìm kiếm bài viết"
            placeholder="Tìm kiếm bài viết..."
            onChange={event => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />

          <select
            value={category}
            aria-label="Lọc danh mục"
            onChange={event => {
              setCategory(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">Tất cả danh mục</option>

            {categories.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

        </div>

        <div className="cp-news-category-tabs">

          <button
            type="button"
            className={category === 'all' ? 'active' : ''}
            aria-pressed={category === 'all'}
            onClick={() => {
              setCategory('all');
              setPage(1);
            }}
          >
            Tất cả
          </button>

          {categories.map(item => (
            <button
              type="button"
              key={item}
              className={category === item ? 'active' : ''}
              aria-pressed={category === item}
              onClick={() => {
                setCategory(item);
                setPage(1);
              }}
            >
              {item}
            </button>
          ))}

        </div>

        <div id="news-results">

          {loading ? (
            <div className="cp-news-list-grid">
              {Array.from({ length: 6 }, (_, index) => (
                <div
                  key={index}
                  className="cp-news-skeleton"
                />
              ))}
            </div>
          ) : error ? (
            <div className="cp-news-empty">
              <h2>{error}</h2>

              <button
                className="cp-news-view-all"
                onClick={() => setRetry(value => value + 1)}
              >
                Thử lại
              </button>
            </div>
          ) : visiblePosts.length === 0 ? (
            <div className="cp-news-empty">
              <h2>Không tìm thấy bài viết</h2>
              <p>Hãy thử từ khóa hoặc danh mục khác.</p>
            </div>
          ) : (
            <>
              <p className="cp-news-result-count">
                {filteredPosts.length} bài viết
              </p>

              <div className="cp-news-list-grid">
                {visiblePosts.map(post => (
                  <PostCard
                    key={post.id}
                    post={post}
                  />
                ))}
              </div>
            </>
          )}

        </div>

        {!loading && !error && totalPages > 1 && (
          <nav
            className="cp-news-pagination"
            aria-label="Phân trang"
          >
            <button
              disabled={currentPage === 1}
              onClick={() => changePage(currentPage - 1)}
            >
              ←
            </button>

            {Array.from(
              { length: totalPages },
              (_, index) => index + 1
            ).map(number => (
              <button
                key={number}
                className={
                  currentPage === number ? 'active' : ''
                }
                aria-current={
                  currentPage === number ? 'page' : undefined
                }
                onClick={() => changePage(number)}
              >
                {number}
              </button>
            ))}

            <button
              disabled={currentPage === totalPages}
              onClick={() => changePage(currentPage + 1)}
            >
              →
            </button>
          </nav>
        )}

      </section>

    </main>

  </>
  );
}
